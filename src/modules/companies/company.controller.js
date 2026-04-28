const { z } = require("zod");
const Company = require("./company.model");
const User = require("../users/user.model");
const Subscription = require("../subscriptions/subscription.model");
const Plan = require("../plans/plan.model");
const { hashPassword } = require("../../utils/hash");
const { ok } = require("../../utils/response");

const createCompanySchema = z.object({
  companyCode: z.string().min(2).max(20),
  companyName: z.string().min(2),
  contactPersonName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  ownerName: z.string().optional(),
  gstNumber: z.string().optional(),
  aadhaarNumber: z.string().optional(),
  adminName: z.string().min(2),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(6),
  planId: z.string().min(1),
});

const updateCompanySchema = z.object({
  companyName: z.string().min(2).optional(),
  contactPersonName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  ownerName: z.string().optional(),
  gstNumber: z.string().optional(),
  aadhaarNumber: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

const resetSchema = z.object({
  newPassword: z.string().min(6),
});

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

async function createCompany(req, res, next) {
  try {
    const body = createCompanySchema.parse(req.body);

    const plan = await Plan.findById(body.planId);
    if (!plan || !plan.isActive) {
      return res.status(400).json({
        success: false,
        message: "Invalid planId",
      });
    }

    const company = await Company.create({
      companyCode: body.companyCode.toUpperCase(),
      companyName: body.companyName,
      contactPersonName: body.contactPersonName,
      email: body.email ? body.email.toLowerCase() : undefined,
      phone: body.phone,
      address: body.address,
      ownerName: body.ownerName,
      gstNumber: body.gstNumber,
      aadhaarNumber: body.aadhaarNumber,
      createdBy: req.user._id,
      status: "ACTIVE",
    });

    const passwordHash = await hashPassword(body.adminPassword);

    const repoAdmin = await User.create({
      name: body.adminName,
      email: body.adminEmail.toLowerCase(),
      passwordHash,
      role: "REPO_ADMIN",
      companyId: company._id,
      isActive: true,
    });

    company.repoAdminUserId = repoAdmin._id;
    await company.save();

    const startDate = new Date();
    const endDate = addMonths(startDate, plan.durationMonths);

    const subscription = await Subscription.create({
      companyId: company._id,
      planId: plan._id,
      startDate,
      endDate,
      status: "ACTIVE",
      paymentStatus: "UNPAID",
      nextReminderAt: addMonths(startDate, plan.durationMonths - 0.2),
    });

    return ok(
      res,
      {
        company,
        repoAdmin: {
          id: repoAdmin._id,
          email: repoAdmin.email,
          password: body.adminPassword,
        },
        subscription,
      },
      "Company created"
    );
  } catch (e) {
    next(e);
  }
}

async function listCompanies(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit || "10", 10), 1),
      50
    );
    const q = (req.query.q || "").trim();
    const status = (req.query.status || "").trim();

    const filter = {};

    if (q) {
      filter.$or = [
        { companyName: { $regex: q, $options: "i" } },
        { companyCode: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }

    if (status === "ACTIVE" || status === "INACTIVE") {
      filter.status = status;
    }

    const total = await Company.countDocuments(filter);

    const items = await Company.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("repoAdminUserId", "email name role");

    return ok(res, { page, limit, total, items }, "Companies");
  } catch (e) {
    next(e);
  }
}

async function getCompany(req, res, next) {
  try {
    const company = await Company.findById(req.params.id).populate(
      "repoAdminUserId",
      "email name role"
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const subscription = await Subscription.findOne({
      companyId: company._id,
    }).populate("planId");

    return ok(res, { company, subscription }, "Company");
  } catch (e) {
    next(e);
  }
}

async function updateCompany(req, res, next) {
  try {
    const body = updateCompanySchema.parse(req.body);

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    Object.assign(company, {
      ...body,
      email: body.email ? body.email.toLowerCase() : company.email,
    });

    await company.save();

    return ok(res, { company }, "Company updated");
  } catch (e) {
    next(e);
  }
}

async function resetRepoAdminPassword(req, res, next) {
  try {
    const body = resetSchema.parse(req.body);

    const company = await Company.findById(req.params.id);
    if (!company || !company.repoAdminUserId) {
      return res.status(404).json({
        success: false,
        message: "Company/admin not found",
      });
    }

    const admin = await User.findById(company.repoAdminUserId);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin user not found",
      });
    }

    admin.passwordHash = await hashPassword(body.newPassword);
    await admin.save();

    return ok(
      res,
      {
        repoAdmin: {
          id: admin._id,
          email: admin.email,
          password: body.newPassword,
        },
      },
      "Repo admin password reset"
    );
  } catch (e) {
    next(e);
  }
}

async function deleteCompany(req, res, next) {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    await Subscription.deleteMany({ companyId: company._id });
    await User.deleteMany({ companyId: company._id });
    await Company.findByIdAndDelete(company._id);

    return ok(res, {}, "Company deleted");
  } catch (e) {
    next(e);
  }
}

async function stats(req, res, next) {
  try {
    const total = await Company.countDocuments({});
    const active = await Company.countDocuments({ status: "ACTIVE" });
    const inactive = await Company.countDocuments({ status: "INACTIVE" });

    return ok(res, { total, active, inactive }, "Stats");
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createCompany,
  listCompanies,
  getCompany,
  updateCompany,
  resetRepoAdminPassword,
  deleteCompany,
  stats,
};