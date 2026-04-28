const express = require("express");
const router = express.Router();
const controller = require("./feedback.controller");
const { protect, authorize, requireCompanyUser } = require("../../middlewares/auth");

router.use(protect, authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"), requireCompanyUser);

router.post("/", controller.createFeedback);
router.get("/", controller.getFeedbacks);

module.exports = router;