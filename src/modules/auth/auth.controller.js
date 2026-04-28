const { z } = require("zod");
const User = require("../users/user.model");
const { comparePassword, hashPassword } = require("../../utils/hash");
const { signToken } = require("../../utils/jwt");
const { ok } = require("../../utils/response");

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const buildAuthResponse = (user, token) => ({
  token,
  user: {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    companyId: user.companyId || null,
  },
});

const loginUserByRoles = async ({ email, password, allowedRoles }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");

  if (!user || !user.isActive) {
    return {
      error: {
        status: 401,
        message: "Invalid credentials",
      },
    };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      error: {
        status: 403,
        message: "You are not allowed to login from this portal",
      },
    };
  }

  const match = await comparePassword(password, user.passwordHash);
  if (!match) {
    return {
      error: {
        status: 401,
        message: "Invalid credentials",
      },
    };
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken({
    userId: user._id,
    role: user.role,
    companyId: user.companyId || null,
  });

  return {
    user,
    token,
  };
};

module.exports.login = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const result = await loginUserByRoles({
      email,
      password,
      allowedRoles: ["SSDI_SUPER_ADMIN", "REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"],
    });

    if (result.error) {
      return res.status(result.error.status).json({
        success: false,
        message: result.error.message,
      });
    }

    return ok(res, buildAuthResponse(result.user, result.token), "Logged in");
  } catch (e) {
    next(e);
  }
};

module.exports.ssdiLogin = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const result = await loginUserByRoles({
      email,
      password,
      allowedRoles: ["SSDI_SUPER_ADMIN"],
    });

    if (result.error) {
      return res.status(result.error.status).json({
        success: false,
        message: result.error.message,
      });
    }

    return ok(
      res,
      buildAuthResponse(result.user, result.token),
      "SSDI admin login successful"
    );
  } catch (e) {
    next(e);
  }
};

module.exports.repoAgentLogin = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const result = await loginUserByRoles({
      email,
      password,
      allowedRoles: ["REPO_STAFF", "REPO_VIEWER"],
    });

    if (result.error) {
      return res.status(result.error.status).json({
        success: false,
        message: result.error.message,
      });
    }

    return ok(
      res,
      buildAuthResponse(result.user, result.token),
      "Repo agent login successful"
    );
  } catch (e) {
    next(e);
  }
};

module.exports.bootstrapSSDIAdmin = async (req, res, next) => {
  try {
    const exists = await User.findOne({ role: "SSDI_SUPER_ADMIN" }).lean();
    if (exists) return ok(res, {}, "SSDI admin already exists");

    const name = process.env.SSDI_ADMIN_NAME || "SSDI Admin";
    const email = (process.env.SSDI_ADMIN_EMAIL || "admin@ssdi.com").toLowerCase();
    const password = process.env.SSDI_ADMIN_PASSWORD || "Admin@123";

    const passwordHash = await hashPassword(password);

    const admin = await User.create({
      name,
      email,
      passwordHash,
      role: "SSDI_SUPER_ADMIN",
      companyId: null,
      isActive: true,
    });

    return ok(
      res,
      {
        admin: {
          id: admin._id,
          email: admin.email,
        },
        password,
      },
      "SSDI admin created"
    );
  } catch (e) {
    next(e);
  }
};