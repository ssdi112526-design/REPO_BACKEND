const express = require("express");
const router = express.Router();
const controller = require("./repoUser.controller");
const { protect, authorize, requireCompanyUser } = require("../../middlewares/auth");

router.use(protect, authorize("REPO_ADMIN"), requireCompanyUser);

router.post("/", controller.createRepoUser);
router.get("/", controller.getRepoUsers);
router.get("/:id", controller.getRepoUserById);
router.put("/:id", controller.updateRepoUser);
router.patch("/:id/status", controller.changeRepoUserStatus);
router.post("/:id/reset-password", controller.resetRepoUserPassword);

module.exports = router;