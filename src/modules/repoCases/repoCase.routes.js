const express = require("express");
const router = express.Router();
const controller = require("./repoCase.controller");
const {
  protect,
  authorize,
  requireCompanyUser,
} = require("../../middlewares/auth");

router.use(
  protect,
  authorize("REPO_ADMIN", "REPO_STAFF", "REPO_VIEWER"),
  requireCompanyUser
);

router.post("/", authorize("REPO_ADMIN", "REPO_STAFF"), controller.createRepoCase);
router.get("/", controller.getRepoCases);
router.get("/:id", controller.getRepoCaseById);
router.post("/:id/remarks", authorize("REPO_ADMIN", "REPO_STAFF"), controller.addRemarkToRepoCase);

module.exports = router;