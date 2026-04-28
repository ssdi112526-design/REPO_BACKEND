const express = require("express");
const multer = require("multer");
const router = express.Router();
const controller = require("./upload.controller");
const { protect, authorize, requireCompanyUser } = require("../../middlewares/auth");

const upload = multer({ storage: multer.memoryStorage() });

router.use(protect, authorize("REPO_ADMIN", "REPO_STAFF"), requireCompanyUser);

router.post("/repo-cases", upload.single("file"), controller.uploadRepoCases);
router.get("/", controller.getUploads);
router.get("/:id", controller.getUploadById);

module.exports = router;