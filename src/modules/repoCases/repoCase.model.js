const mongoose = require("mongoose");

const remarkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    addedByName: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const repoCaseSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true, index: true },

    caseCode: { type: String, required: true, trim: true, unique: true },
    referenceNumber: { type: String, trim: true },
    loanAccountNumber: { type: String, trim: true, index: true },

    bankName: { type: String, trim: true, index: true },
    branchName: { type: String, trim: true },

    customerName: { type: String, required: true, trim: true, index: true },
    fatherName: { type: String, trim: true },
    mobileNumber: { type: String, trim: true, index: true },
    alternateMobileNumber: { type: String, trim: true },

    vehicleNumber: { type: String, trim: true, uppercase: true, index: true },
    chassisNumber: { type: String, trim: true, uppercase: true, index: true },
    engineNumber: { type: String, trim: true, uppercase: true, index: true },
    vehicleType: { type: String, trim: true },
    vehicleModel: { type: String, trim: true },
    vehicleBrand: { type: String, trim: true },
    registrationState: { type: String, trim: true },

    addressLine1: { type: String, trim: true },
    addressLine2: { type: String, trim: true },
    city: { type: String, trim: true, index: true },
    district: { type: String, trim: true },
    state: { type: String, trim: true, index: true },
    pincode: { type: String, trim: true },

    emiAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    totalOutstandingAmount: { type: Number, default: 0 },

    assignedToUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    bucket: { type: String, trim: true },
    priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
    repoStatus: {
      type: String,
      enum: ["NEW", "IN_PROGRESS", "FOLLOW_UP", "PENDING_CONFIRMATION", "RESOLVED", "REPOSSESSED", "CLOSED", "CANCELLED"],
      default: "NEW",
      index: true,
    },

    otpStatus: {
      type: String,
      enum: ["NOT_SENT", "SENT", "VERIFIED", "FAILED"],
      default: "NOT_SENT",
      index: true,
    },

    blacklistStatus: {
      type: String,
      enum: ["NO", "YES"],
      default: "NO",
      index: true,
    },

    confirmationStatus: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "REJECTED"],
      default: "PENDING",
      index: true,
    },

    lastActionAt: { type: Date, default: null },
    nextFollowUpAt: { type: Date, default: null },

    remarks: [remarkSchema],
    fieldNotes: { type: String, trim: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

repoCaseSchema.index({ companyId: 1, vehicleNumber: 1 });
repoCaseSchema.index({ companyId: 1, loanAccountNumber: 1 });
repoCaseSchema.index({ companyId: 1, repoStatus: 1 });
repoCaseSchema.index({ companyId: 1, customerName: 1 });

module.exports = mongoose.model("RepoCase", repoCaseSchema);