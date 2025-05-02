const express = require("express");
const router = express.Router();
const loanController = require("../controllers/loanController");

// Create a new loan
router.post("/loan", loanController.createLoan);

// Get all loans (with optional filtering/search)
router.get("/loan", loanController.getAllLoans);

// Get single loan by userId
router.get("/loan/user/:userId", loanController.getLoanByUserId);

// Get single loan by number
router.get("/loan/number/:number", loanController.getLoanByNumber);

// Update a loan (all fields except userId & number)
router.put("/loan/:id", loanController.updateLoan);

// Delete a loan
router.delete("/loan/:id", loanController.deleteLoan);

module.exports = router;
