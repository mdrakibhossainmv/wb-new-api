const mongoose = require("mongoose");
const Bank = require("../models/Bank");
const User = require("../models/User");

// helper to validate ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// CREATE
exports.createBank = async (req, res) => {
  const { userId, number, method, accountNumber, accountHolder, bankName, branchName, notes } = req.body;

  // 1️⃣ Validate userId
  if (!isValidObjectId(userId)) {
    return res.status(400).json({ success: false, error: "Invalid userId" });
  }

  // 2️⃣ Ensure user exists
  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found" });
  }

  // 3️⃣ Prevent duplicate per user
  if (await Bank.findOne({ userId })) {
    return res.status(409).json({ success: false, error: "Bank info already exists for this user" });
  }

  // 4️⃣ Validate required primitives
  if (typeof number !== "number") {
    return res.status(400).json({ success: false, error: "Number is required and must be numeric" });
  }
  if (!["bkash", "nagad", "bank"].includes(method)) {
    return res.status(400).json({ success: false, error: "Payment method is required and must be 'bkash', 'nagad' or 'bank'" });
  }
  if (!accountNumber) {
    return res.status(400).json({ success: false, error: "Account number is required" });
  }
  // 5️⃣ If method is 'bank', then these fields become required
  if (method === "bank") {
    if (!accountHolder) {
      return res.status(400).json({ success: false, error: "Account holder name is required for Bank method" });
    }
    if (!bankName) {
      return res.status(400).json({ success: false, error: "Bank name is required for Bank method" });
    }
    if (!branchName) {
      return res.status(400).json({ success: false, error: "Branch name is required for Bank method" });
    }
  }

  try {
    // 6️⃣ Create document
    const bank = await Bank.create({ userId, number, method, accountNumber, accountHolder, bankName, branchName, notes });

    // 7️⃣ Flip user.bank → true
    user.bank = true;
    await user.save();

    return res.status(201).json({ success: true, data: bank });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, error: "Duplicate number or userId" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    return res.status(500).json({ success: false, error: err.message });
  }
};

// READ ALL
exports.getAllBanks = async (req, res) => {
  try {
    const { search, method } = req.query;
    const query = {};

    if (search) {
      const n = Number(search);
      query.number = isNaN(n) ? { $regex: search, $options: "i" } : n;
    }
    if (method) {
      if (!["bkash", "nagad", "bank"].includes(method)) {
        return res.status(400).json({ success: false, error: "Invalid method filter" });
      }
      query.method = method;
    }

    const banks = await Bank.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: banks });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// READ BY NUMBER
exports.getBankByNumber = async (req, res) => {
  try {
    const num = Number(req.params.number);
    if (isNaN(num)) {
      return res.status(400).json({ success: false, error: "Invalid number param" });
    }
    const bank = await Bank.findOne({ number: num });
    if (!bank) {
      return res.status(404).json({ success: false, error: "Bank info not found" });
    }
    return res.status(200).json({ success: true, data: bank });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// READ BY USER ID
exports.getBankByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!isValidObjectId(userId)) {
      return res.status(400).json({ success: false, error: "Invalid userId" });
    }
    const bank = await Bank.findOne({ userId });
    if (!bank) {
      return res.status(404).json({ success: false, error: "Bank info not found" });
    }
    return res.status(200).json({ success: true, data: bank });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

// UPDATE
exports.updateBank = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid bank ID" });
    }

    // Only allow these fields to be updated
    const allowed = ["method", "accountNumber", "accountHolder", "bankName", "branchName", "notes"];
    const updates = {};
    for (let f of allowed) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }

    // If method changed to 'bank', ensure other fields are present
    if (updates.method === "bank") {
      if (!updates.accountHolder) return res.status(400).json({ success: false, error: "Account holder name is required for Bank method" });
      if (!updates.bankName) return res.status(400).json({ success: false, error: "Bank name is required for Bank method" });
      if (!updates.branchName) return res.status(400).json({ success: false, error: "Branch name is required for Bank method" });
    }

    const bank = await Bank.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!bank) {
      return res.status(404).json({ success: false, error: "Bank info not found" });
    }
    return res.status(200).json({ success: true, data: bank });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    return res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE
exports.deleteBank = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid bank ID" });
    }

    const bank = await Bank.findByIdAndDelete(id);
    if (!bank) {
      return res.status(404).json({ success: false, error: "Bank info not found" });
    }

    // Flip user.bank → false
    await User.findByIdAndUpdate(bank.userId, { bank: false });

    return res.status(200).json({ success: true, message: "Bank info deleted" });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
