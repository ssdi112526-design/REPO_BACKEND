const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    category: { type: String, enum: ["BUG", "FEATURE_REQUEST", "SUPPORT", "GENERAL"], default: "GENERAL" },
    status: { type: String, enum: ["OPEN", "IN_REVIEW", "RESOLVED"], default: "OPEN" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);