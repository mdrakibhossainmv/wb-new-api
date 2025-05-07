const express = require("express");
const { createTransaction, getAllTransactions, getTransactionsByNumber, getTransactionsByUserId } = require("../controllers/transactionController");

const router = express.Router();

// Create a transaction
// POST /transaction
router.post("/transaction", createTransaction);

// List + filter + paginate
// GET /transaction
router.get("/transaction", getAllTransactions);

// Get by customer number
// GET /transaction/number/:number
router.get("/transaction/number/:number", getTransactionsByNumber);

// Get by userId
// GET /transaction/user/:userId
router.get("/transaction/user/:userId", getTransactionsByUserId);

module.exports = router;
