const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Loan = require("../models/Loan");
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST   /transactions
exports.createTransaction = async (req, res) => {
  try {
    const { number, userId, image, info, amount } = req.body;

    // 1️⃣ Validate required fields
    if (typeof number !== "number") {
      return res.status(400).json({ success: false, error: "Number is required and must be numeric" });
    }
    if (!isValidObjectId(userId)) {
      return res.status(400).json({ success: false, error: "Invalid userId" });
    }
    if (!image) {
      return res.status(400).json({ success: false, error: "Image is required" });
    }
    if (!info) {
      return res.status(400).json({ success: false, error: "Info is required" });
    }
    if (typeof amount !== "string" && typeof amount !== "number") {
      return res.status(400).json({ success: false, error: "Amount is required" });
    }

    // 2️⃣ Create the transaction
    const tx = await Transaction.create({ number, userId, image, info, amount });

    // 3️⃣ Update the loan: set loanStatus to PayPending, shotStatus to false
    const loan = await Loan.findOneAndUpdate({ userId }, { loanStatus: "PayPending", shotStatus: false }, { new: true, runValidators: true });
    if (!loan) {
      // transaction created but no loan found
      return res.status(201).json({
        success: true,
        data: tx,
        warning: "Transaction recorded, but no matching Loan document was found to update.",
      });
    }

    // 4️⃣ Return success
    res.status(201).json({
      success: true,
      data: tx,
      loan: {
        loanStatus: loan.loanStatus,
        shotStatus: loan.shotStatus,
      },
    });
  } catch (err) {
    console.error("createTransaction:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET    /transactions
// supports pagination & filtering by `number` and/or `userId`
exports.getAllTransactions = async (req, res) => {
  try {
    let { page = 1, limit = 10, number, userId } = req.query;
    page = parseInt(page, 10);
    limit = parseInt(limit, 10);
    if (isNaN(page) || page < 1) page = 1;
    if (isNaN(limit) || limit < 1) limit = 10;

    const filter = {};
    if (number !== undefined) {
      const n = Number(number);
      if (isNaN(n)) {
        return res.status(400).json({ success: false, error: "Invalid number filter" });
      }
      filter.number = n;
    }
    if (userId !== undefined) {
      if (!isValidObjectId(userId)) {
        return res.status(400).json({ success: false, error: "Invalid userId filter" });
      }
      filter.userId = userId;
    }

    const total = await Transaction.countDocuments(filter);
    const docs = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: docs,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (err) {
    console.error("getAllTransactions:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET    /transactions/number/:number
exports.getTransactionsByNumber = async (req, res) => {
  try {
    const num = Number(req.params.number);
    if (isNaN(num)) {
      return res.status(400).json({ success: false, error: "Invalid number" });
    }
    const docs = await Transaction.find({ number: num }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: docs });
  } catch (err) {
    console.error("getTransactionsByNumber:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET    /transactions/user/:userId
exports.getTransactionsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!isValidObjectId(userId)) {
      return res.status(400).json({ success: false, error: "Invalid userId" });
    }
    const docs = await Transaction.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: docs });
  } catch (err) {
    console.error("getTransactionsByUserId:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};
