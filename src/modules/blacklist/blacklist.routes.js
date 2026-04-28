const express = require("express");
const router = express.Router();
const controller = require("./blacklist.controller");
const { protect, authorize, requireCompanyUser } = require("../../middlewares/auth");

router.use(protect, authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"), requireCompanyUser);

router.post("/", authorize("REPO_ADMIN", "REPO_STAFF"), controller.createBlacklistEntry);
router.get("/", controller.getBlacklistEntries);
router.patch("/:id/remove", authorize("REPO_ADMIN", "REPO_STAFF"), controller.removeBlacklistEntry);

module.exports = router;