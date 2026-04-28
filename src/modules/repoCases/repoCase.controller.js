const RepoCase = require("./repoCase.model");

const buildCaseCode = () => {
  return `CASE-${Date.now()}`;
};

const createRepoCase = async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const {
      bankName,
      branchName,
      customerName,
      mobileNumber,
      loanAccountNumber,
      vehicleNumber,
      addressLine1,
      city,
      state,
      remarks,
    } = req.body;

    if (!bankName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Bank name is required.",
      });
    }

    if (!branchName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Branch name is required.",
      });
    }

    if (!customerName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required.",
      });
    }

    if (!mobileNumber?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required.",
      });
    }

    if (!loanAccountNumber?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Loan account number is required.",
      });
    }

    if (!vehicleNumber?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number is required.",
      });
    }

    if (!addressLine1?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Address is required.",
      });
    }

    if (!city?.trim()) {
      return res.status(400).json({
        success: false,
        message: "City is required.",
      });
    }

    if (!state?.trim()) {
      return res.status(400).json({
        success: false,
        message: "State is required.",
      });
    }

    const duplicate = await RepoCase.findOne({
      companyId,
      $or: [
        { loanAccountNumber: loanAccountNumber.trim() },
        { vehicleNumber: vehicleNumber.trim().toUpperCase() },
      ],
    });

    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: "A case with the same loan number or vehicle number already exists.",
      });
    }

    const data = {
      companyId,
      caseCode: req.body.caseCode || buildCaseCode(),
      bankName: bankName.trim(),
      branchName: branchName.trim(),
      customerName: customerName.trim(),
      mobileNumber: mobileNumber.trim(),
      loanAccountNumber: loanAccountNumber.trim(),
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      addressLine1: addressLine1.trim(),
      city: city.trim(),
      state: state.trim(),
      createdBy: req.user.userId,
      updatedBy: req.user.userId,
    };

    if (remarks?.trim()) {
      data.remarks = [
        {
          text: remarks.trim(),
          addedBy: req.user.userId,
          addedByName: req.user.name,
          createdAt: new Date(),
        },
      ];
    }

    const doc = await RepoCase.create(data);

    return res.status(201).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getRepoCases = async (req, res) => {
  try {
    const companyId = req.user.companyId;
    const {
      search = "",
      type = "general",
      page = 1,
      limit = 50,
    } = req.query;

    const query = { companyId };
    const trimmedSearch = String(search || "").trim();

    if (trimmedSearch) {
      const regex = new RegExp(trimmedSearch, "i");

      if (type === "vehicleNumber") {
        query.vehicleNumber = regex;
      } else if (type === "loanAccountNumber") {
        query.loanAccountNumber = regex;
      } else {
        query.$or = [
          { vehicleNumber: regex },
          { loanAccountNumber: regex },
          { customerName: regex },
          { mobileNumber: regex },
          { bankName: regex },
          { branchName: regex },
          { chassisNumber: regex },
          { engineNumber: regex },
          { caseCode: regex },
        ];
      }
    }

    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.max(Number(limit) || 50, 1);
    const skip = (safePage - 1) * safeLimit;

    const items = await RepoCase.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean();

    const total = await RepoCase.countDocuments(query);

    return res.json({
      success: true,
      items,
      total,
      page: safePage,
      limit: safeLimit,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getRepoCaseById = async (req, res) => {
  try {
    const doc = await RepoCase.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
    }).populate("assignedToUserId", "name email role");

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: "Case not found.",
      });
    }

    return res.json({
      success: true,
      data: doc,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const addRemarkToRepoCase = async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Remark text is required.",
      });
    }

    const doc = await RepoCase.findOne({
      _id: req.params.id,
      companyId: req.user.companyId,
    });

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: "Case not found.",
      });
    }

    doc.remarks.push({
      text,
      addedBy: req.user.userId,
      addedByName: req.user.name,
      createdAt: new Date(),
    });

    doc.updatedBy = req.user.userId;
    doc.lastActionAt = new Date();

    await doc.save();

    return res.status(201).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createRepoCase,
  getRepoCases,
  getRepoCaseById,
  addRemarkToRepoCase,
};