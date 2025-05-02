const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const User = require("../models/User");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.createLoan = async (req, res) => {
  const { userId, number, months, amount, installment } = req.body;

  // 1️⃣ Validate userId
  if (!isValidObjectId(userId)) {
    return res.status(400).json({ success: false, error: "Invalid userId" });
  }

  // 2️⃣ Fetch user
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found" });
  }

  // 3️⃣ Ensure they've filled their personal info first
  if (!user.info) {
    return res.status(400).json({
      success: false,
      error: "Please complete your personal information before applying for a loan",
    });
  }

  // 4️⃣ Ensure they haven't already created a loan
  if (user.loan) {
    return res.status(409).json({ success: false, error: "Loan already exists for this user" });
  }

  // 5️⃣ Validate numeric fields
  if (typeof number !== "number") {
    return res.status(400).json({ success: false, error: "Number is required" });
  }
  if (typeof months !== "number") {
    return res.status(400).json({ success: false, error: "Months is required" });
  }
  if (typeof amount !== "number") {
    return res.status(400).json({ success: false, error: "Amount is required" });
  }
  if (typeof installment !== "number") {
    return res.status(400).json({ success: false, error: "Installment is required" });
  }

  try {
    // 6️⃣ Create the Loan document
    const newLoan = await Loan.create({ userId, number, months, amount, installment });

    // 7️⃣ Mark the user's loan flag = true
    await User.findByIdAndUpdate(userId, { loan: true }, { runValidators: true });

    // 8️⃣ Respond
    return res.status(201).json({ success: true, data: newLoan });
  } catch (error) {
    // Handle validation or duplicate‐key errors cleanly
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, error: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ success: false, error: "Duplicate loan number or userId" });
    }
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllLoans = async (req, res) => {
  try {
    const { number, userId, months, amount, loanStatus, shotStatus } = req.query;
    const query = {};

    if (userId) {
      if (!isValidObjectId(userId)) {
        return res.status(400).json({ success: false, error: "Invalid userId" });
      }
      query.userId = userId;
    }
    if (number) query.number = Number(number);
    if (months) query.months = Number(months);
    if (amount) query.amount = Number(amount);
    if (loanStatus) query.loanStatus = loanStatus;
    if (shotStatus !== undefined) query.shotStatus = shotStatus === "true";

    const loans = await Loan.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: loans });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getLoanByUserId = async (req, res) => {
  const { userId } = req.params;
  if (!isValidObjectId(userId)) {
    return res.status(400).json({ success: false, error: "Invalid userId" });
  }
  const loan = await Loan.findOne({ userId });
  if (!loan) {
    return res.status(404).json({ success: false, error: "Loan not found" });
  }
  res.status(200).json({ success: true, data: loan });
};

exports.getLoanByNumber = async (req, res) => {
  const num = Number(req.params.number);
  if (isNaN(num)) {
    return res.status(400).json({ success: false, error: "Invalid number" });
  }
  const loan = await Loan.findOne({ number: num });
  if (!loan) {
    return res.status(404).json({ success: false, error: "Loan not found" });
  }
  res.status(200).json({ success: true, data: loan });
};

exports.updateLoan = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid loan ID" });
  }

  // strip out userId & number
  const { userId, number, ...updates } = req.body;

  try {
    const updated = await Loan.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ success: false, error: "Loan not found" });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ success: false, error: error.message });
    }
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteLoan = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid loan ID" });
  }
  const deleted = await Loan.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: "Loan not found" });
  }
  res.status(200).json({ success: true, message: "Loan deleted successfully" });
};
