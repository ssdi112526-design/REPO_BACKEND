const BlacklistEntry = require("./blacklist.model");
const RepoCase = require("../repoCases/repoCase.model");

const createBlacklistEntry = async (req, res) => {
  try {
    const { caseId, reason, remarks } = req.body;

    const repoCase = await RepoCase.findOne({
      _id: caseId,
      companyId: req.user.companyId,
    });

    if (!repoCase) {
      return res.status(404).json({ success: false, message: "Case not found." });
    }

    const entry = await BlacklistEntry.create({
      companyId: req.user.companyId,
      caseId,
      vehicleNumber: repoCase.vehicleNumber,
      chassisNumber: repoCase.chassisNumber,
      customerName: repoCase.customerName,
      reason,
      remarks,
      blacklistedBy: req.user.userId,
    });

    repoCase.blacklistStatus = "YES";
    repoCase.updatedBy = req.user.userId;
    await repoCase.save();

    return res.status(201).json({ success: true, data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getBlacklistEntries = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { companyId: req.user.companyId };
    if (status) query.status = status;

    const entries = await BlacklistEntry.find(query)
      .populate("caseId", "caseCode customerName vehicleNumber")
      .populate("blacklistedBy", "name email")
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: entries });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const removeBlacklistEntry = async (req, res) => {
  try {
    const entry = await BlacklistEntry.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
    });

    if (!entry) {
      return res.status(404).json({ success: false, message: "Blacklist entry not found." });
    }

    entry.status = "REMOVED";
    entry.removedBy = req.user.userId;
    entry.removedAt = new Date();
    await entry.save();

    const repoCase = await RepoCase.findById(entry.caseId);
    if (repoCase) {
      repoCase.blacklistStatus = "NO";
      repoCase.updatedBy = req.user.userId;
      await repoCase.save();
    }

    return res.json({ success: true, data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBlacklistEntry,
  getBlacklistEntries,
  removeBlacklistEntry,
};