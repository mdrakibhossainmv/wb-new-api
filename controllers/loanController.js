const mongoose = require("mongoose");
const Loan = require("../models/Loan");

// Validate ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create loan
exports.createLoan = async (req, res) => {
  try {
    const newLoan = await Loan.create(req.body);
    res.status(201).json({ success: true, data: newLoan });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Get all loans with optional search and filters
exports.getAllLoans = async (req, res) => {
  try {
    const { search, loanStatus, shotStatus } = req.query;
    const query = {};

    if (search) {
      const numberSearch = !isNaN(search) ? Number(search) : null;
      query.$or = [{ "userInfo.fullName": new RegExp(search, "i") }, { number: numberSearch }, { "userInfo.mobileNumber": new RegExp(search) }];
    }

    if (loanStatus) query.loanStatus = loanStatus;
    if (shotStatus !== undefined) query.shotStatus = shotStatus === "true";

    const loans = await Loan.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: loans });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get loan by number
exports.getLoanByNumber = async (req, res) => {
  try {
    const loan = await Loan.findOne({ number: req.params.number });
    if (!loan) return res.status(404).json({ success: false, error: "Loan not found" });
    res.status(200).json({ success: true, data: loan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get loan by userId
exports.getLoanByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!isValidObjectId(userId)) return res.status(400).json({ success: false, error: "Invalid userId" });

    const loan = await Loan.findOne({ userId });
    if (!loan) return res.status(404).json({ success: false, error: "Loan not found" });

    res.status(200).json({ success: true, data: loan });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update full loan
exports.updateLoan = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, error: "Invalid loan ID" });

    const updated = await Loan.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, error: "Loan not found" });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update loan status & notes only
exports.updateStatusInfo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, error: "Invalid loan ID" });

    const allowedFields = ["loanStatus", "shotStatus", "shotAmount", "shotInfo", "notes"];
    const updates = {};

    for (let field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updated = await Loan.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, error: "Loan not found" });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update userInfo only
exports.updateUserInfo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, error: "Invalid loan ID" });

    const updated = await Loan.findByIdAndUpdate(id, { userInfo: req.body }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, error: "Loan not found" });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Update nomineeInfo only
exports.updateNomineeInfo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, error: "Invalid loan ID" });

    const updated = await Loan.findByIdAndUpdate(id, { nomineeInfo: req.body }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, error: "Loan not found" });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// Delete loan
exports.deleteLoan = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, error: "Invalid loan ID" });

    const deleted = await Loan.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, error: "Loan not found" });

    res.status(200).json({ success: true, message: "Loan deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
