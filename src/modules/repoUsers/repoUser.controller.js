const User = require("../users/user.model");
const { hashPassword } = require("../../utils/hash");

const createRepoUser = async (req, res) => {
  try {
    const companyId = req.user.companyId;
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and role are required.",
      });
    }

    if (!["REPO_STAFF", "REPO_VIEWER"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be REPO_STAFF or REPO_VIEWER.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      passwordHash,
      role,
      companyId,
      isActive: true,
    });

    return res.status(201).json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getRepoUsers = async (req, res) => {
  try {
    const users = await User.find({
      companyId: req.user.companyId,
      role: { $in: ["REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"] },
    }).select("-passwordHash");

    return res.json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getRepoUserById = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      role: { $in: ["REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"] },
    }).select("-passwordHash");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateRepoUser = async (req, res) => {
  try {
    const { name, phone, role, isActive } = req.body;

    const user = await User.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      role: { $in: ["REPO_STAFF", "REPO_VIEWER"] },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (role && !["REPO_STAFF", "REPO_VIEWER"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    return res.json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const changeRepoUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      role: { $in: ["REPO_STAFF", "REPO_VIEWER"] },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    user.isActive = Boolean(isActive);
    await user.save();

    return res.json({ success: true, data: user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const resetRepoUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters.",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
      role: { $in: ["REPO_STAFF", "REPO_VIEWER", "REPO_ADMIN"] },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    user.passwordHash = await hashPassword(newPassword);
    await user.save();

    return res.json({ success: true, message: "Password reset successful." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createRepoUser,
  getRepoUsers,
  getRepoUserById,
  updateRepoUser,
  changeRepoUserStatus,
  resetRepoUserPassword,
};