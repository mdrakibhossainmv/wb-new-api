const mongoose = require("mongoose");
const Staff = require("../models/Staff");
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /staff
exports.createStaff = async (req, res) => {
  try {
    const { displayName, realName, passport } = req.body;

    // 1️⃣ Validate required
    if (!displayName || typeof displayName !== "string" || !displayName.trim()) {
      return res.status(400).json({ success: false, error: "Display Name is required" });
    }

    // 2️⃣ Create
    const staff = await Staff.create({ displayName: displayName.trim(), realName: realName?.trim(), passport });
    res.status(201).json({ success: true, data: staff });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// GET /staff
exports.getAllStaff = async (req, res) => {
  try {
    const list = await Staff.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// GET /staff/:id
exports.getStaffById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid staff ID" });
    }
    const staff = await Staff.findById(id);
    if (!staff) {
      return res.status(404).json({ success: false, error: "Staff not found" });
    }
    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// DELETE /staff/:id
exports.deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid staff ID" });
    }
    const deleted = await Staff.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Staff not found" });
    }
    res.status(200).json({ success: true, message: "Staff deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};
