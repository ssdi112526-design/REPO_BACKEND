const Confirmation = require("./confirmation.model");

// CREATE
exports.createConfirmation = async (req, res) => {
  try {
    const { caseId, note } = req.body;

    if (!caseId) {
      return res.status(400).json({
        success: false,
        message: "caseId is required",
      });
    }

    const newItem = await Confirmation.create({
      caseId,
      note,
      status: "PENDING",
    });

    res.json({
      success: true,
      data: newItem,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// GET ALL (ADMIN)
exports.getAllConfirmations = async (req, res) => {
  try {
    const list = await Confirmation.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      data: list,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// UPDATE STATUS (ADMIN)
exports.updateConfirmationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await Confirmation.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};