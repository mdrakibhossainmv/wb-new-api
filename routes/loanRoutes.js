const express = require("express");
const loanController = require("../controllers/loanController");

const router = express.Router();

// CREATE loan
router.post("/loan", loanController.createLoan);

// GET all loans (with search/filter)
router.get("/loan", loanController.getAllLoans);

// GET loan by number
router.get("/loan/number/:number", loanController.getLoanByNumber);

// GET loan by userId
router.get("/loan/user/:userId", loanController.getLoanByUserId);

// UPDATE entire loan
router.put("/loan/:id", loanController.updateLoan);

// UPDATE loanStatus, shotStatus, shotAmount, shotInfo, notes
router.put("/loan/:id/status-info", loanController.updateStatusInfo);

// UPDATE userInfo only
router.put("/loan/:id/user-info", loanController.updateUserInfo);

// UPDATE nomineeInfo only
router.put("/loan/:id/nominee-info", loanController.updateNomineeInfo);

// DELETE loan
router.delete("/loan/:id", loanController.deleteLoan);

module.exports = router;
