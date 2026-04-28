const Feedback = require("./feedback.model");

const createFeedback = async (req, res) => {
  try {
    const { subject, message, category } = req.body;

    const doc = await Feedback.create({
      companyId: req.user.companyId,
      userId: req.user.userId,
      subject,
      message,
      category,
    });

    return res.status(201).json({ success: true, data: doc });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getFeedbacks = async (req, res) => {
  try {
    const docs = await Feedback.find({ companyId: req.user.companyId })
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: docs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createFeedback,
  getFeedbacks,
};