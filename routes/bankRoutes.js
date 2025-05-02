const express = require("express");
const router = express.Router();
const controller = require("../controllers/bankController");

// Create
router.post("/bank", controller.createBank);

// Read all, with optional ?search=&method=
router.get("/bank", controller.getAllBanks);

// Read one by number
router.get("/bank/number/:number", controller.getBankByNumber);

// Read one by userId
router.get("/bank/user/:userId", controller.getBankByUserId);

// Update (accountHolder, accountNumber, bankName, branchName, notes, method)
router.put("/bank/:id", controller.updateBank);

// Delete
router.delete("/bank/:id", controller.deleteBank);

module.exports = router;
