const express = require("express");
const router = express.Router();

const controller = require("./company.controller");
const { protect, authorize } = require("../../middlewares/auth");

router.use(protect, authorize("SSDI_SUPER_ADMIN"));

router.post("/", controller.createCompany);
router.get("/stats", controller.stats);
router.get("/", controller.listCompanies);
router.get("/:id", controller.getCompany);
router.put("/:id", controller.updateCompany);
router.delete("/:id", controller.deleteCompany);
router.post("/:id/reset-repo-admin-password", controller.resetRepoAdminPassword);

module.exports = router;