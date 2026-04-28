const express = require("express");
const router = express.Router();
const controller = require("./repoAdmin.controller");
const { protect, authorize, requireCompanyUser } = require("../../middlewares/auth");

router.post("/login", controller.loginRepoAdmin);

router.get(
  "/me",
  protect,
  authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"),
  requireCompanyUser,
  controller.getMe
);

router.get(
  "/company",
  protect,
  authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"),
  requireCompanyUser,
  controller.getMyCompany
);

router.get(
  "/subscription",
  protect,
  authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"),
  requireCompanyUser,
  controller.getMySubscription
);

router.get(
  "/dashboard",
  protect,
  authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"),
  requireCompanyUser,
  controller.getDashboard
);

module.exports = router;