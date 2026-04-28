const express = require("express");
const router = express.Router();

const controller = require("./confirmation.controller");

// create confirmation (staff/viewer)
router.post("/", controller.createConfirmation);

// get all confirmations (admin)
router.get("/", controller.getAllConfirmations);

// update status (admin approve/reject)
router.patch("/:id", controller.updateConfirmationStatus);

module.exports = router;