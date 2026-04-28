const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },

    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    status: { type: String, enum: ["ACTIVE", "EXPIRED", "CANCELLED", "PAST_DUE"], default: "ACTIVE" },
    paymentStatus: { type: String, enum: ["PAID", "UNPAID"], default: "UNPAID" },

    lastReminderSentAt: { type: Date, default: null },
    nextReminderAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Subscription", subscriptionSchema);
