const express = require("express");
const router = express.Router();
const infoController = require("../controllers/infoController");

// Create new Info
router.post("/info", infoController.createInfo);

// Read
router.get("/info/:id", infoController.getInfoById);
router.get("/info/number/:number", infoController.getInfoByNumber);

// Update
router.patch("/info/:id", infoController.updateInfo);
router.patch("/info/:id/personal", infoController.updatePersonal);
router.patch("/info/:id/nominee", infoController.updateNominee);

// Delete
router.delete("/info/:id", infoController.deleteInfo);

module.exports = router;
