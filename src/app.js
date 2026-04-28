const express = require("express");
const cors = require("cors");

const authRoutes = require("./modules/auth/auth.routes");
const companyRoutes = require("./modules/companies/company.routes");
const planRoutes = require("./modules/plans/plan.routes");
const paymentRoutes = require("./modules/payments/payment.routes");
const repoAdminRoutes = require("./modules/repoAdmin/repoAdmin.routes");
const repoUserRoutes = require("./modules/repoUsers/repoUser.routes");
const repoCaseRoutes = require("./modules/repoCases/repoCase.routes");
const otpLogRoutes = require("./modules/otpLogs/otpLog.routes");
const blacklistRoutes = require("./modules/blacklist/blacklist.routes");
const feedbackRoutes = require("./modules/feedbacks/feedback.routes");
const financeRoutes = require("./modules/finances/finance.routes");
const uploadRoutes = require("./modules/uploads/upload.routes");
const reportRoutes = require("./modules/reports/report.routes");
const subscriptionRoutes = require("./modules/subscriptions/subscription.routes");
const companyBankRoutes = require("./modules/companyBanks/companyBank.routes");

// ✅ FIXED CONFIRMATION IMPORT
const confirmationRoutes = require("./modules/confirmations/confirmation.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "API is working." });
});

// routes
app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

app.use("/api/repo-admin", repoAdminRoutes);
app.use("/api/repo-users", repoUserRoutes);
app.use("/api/repo-cases", repoCaseRoutes);
app.use("/api/otp", otpLogRoutes);
app.use("/api/blacklist", blacklistRoutes);

// ✅ FIXED ROUTE
app.use("/api/confirmations", confirmationRoutes);

app.use("/api/feedback", feedbackRoutes);
app.use("/api/finances", financeRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/company-banks", companyBankRoutes);

module.exports = app;