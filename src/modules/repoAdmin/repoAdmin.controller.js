const User = require("../users/user.model");
const Company = require("../companies/company.model");
const Subscription = require("../subscriptions/subscription.model");
const RepoCase = require("../repoCases/repoCase.model");
const OtpLog = require("../otpLogs/otpLog.model");
const BlacklistEntry = require("../blacklist/blacklist.model");
const Confirmation = require("../confirmations/confirmation.model");
const { comparePassword } = require("../../utils/hash");
const { signToken } = require("../../utils/jwt");

const loginRepoAdmin = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email,
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    if (user.role !== "REPO_ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only repo admin can login here.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "User is inactive.",
      });
    }

    const company = await Company.findById(user.companyId);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found.",
      });
    }

    if (company.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Company is inactive.",
      });
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken({
      userId: user._id,
      role: user.role,
      companyId: user.companyId || null,
    });

    return res.json({
      success: true,
      message: "Repo admin login successful.",
      data: {
        token,
        user: {
          id: user._id,
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyId: user.companyId,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-passwordHash");
    return res.json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMyCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.user.companyId).populate(
      "repoAdminUserId",
      "name email role isActive lastLoginAt"
    );

    return res.json({ success: true, data: company });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMySubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ companyId: req.user.companyId })
      .sort({ createdAt: -1 })
      .populate("planId");

    return res.json({ success: true, data: subscription });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getDashboard = async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [
      totalCases,
      activeCases,
      newCasesToday,
      pendingOtp,
      blacklistedCases,
      pendingConfirmations,
      resolvedCases,
      usersCount,
      recentCases,
      latestOtpLogs,
    ] = await Promise.all([
      RepoCase.countDocuments({ companyId }),
      RepoCase.countDocuments({
        companyId,
        repoStatus: { $in: ["NEW", "IN_PROGRESS", "FOLLOW_UP", "PENDING_CONFIRMATION"] },
      }),
      RepoCase.countDocuments({
        companyId,
        createdAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      }),
      RepoCase.countDocuments({
        companyId,
        otpStatus: { $in: ["NOT_SENT", "SENT"] },
      }),
      BlacklistEntry.countDocuments({ companyId, status: "ACTIVE" }),
      Confirmation.countDocuments({ companyId, status: "PENDING" }),
      RepoCase.countDocuments({
        companyId,
        repoStatus: { $in: ["RESOLVED", "REPOSSESSED", "CLOSED"] },
      }),
      User.countDocuments({
        companyId,
        role: { $in: ["REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"] },
      }),
      RepoCase.find({ companyId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("caseCode customerName vehicleNumber repoStatus createdAt"),
      OtpLog.find({ companyId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("mobileNumber status sentAt verifiedAt"),
    ]);

    return res.json({
      success: true,
      data: {
        totalCases,
        activeCases,
        newCasesToday,
        pendingOtp,
        blacklistedCases,
        pendingConfirmations,
        resolvedCases,
        usersCount,
        recentCases,
        latestOtpLogs,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  loginRepoAdmin,
  getMe,
  getMyCompany,
  getMySubscription,
  getDashboard,
};