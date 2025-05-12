const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET } = require("../config");

// Validate Bangladeshi mobile numbers
const numberRegex = /^\d{10,11}$/;
// Password policy: at least 6 chars
const passwordRegex = /^.{6,}$/;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET
exports.loginAsUser = async (req, res) => {
  const { number, userId } = req.query;

  // 1) Validate inputs
  const num = Number(number);
  if (isNaN(num)) {
    return res.status(400).json({ success: false, error: "Invalid number" });
  }
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ success: false, error: "Invalid userId" });
  }

  // 2) Lookup user by both number and _id
  const user = await User.findOne({ _id: userId, number: num }).select("-password");
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found" });
  }

  // 3) Issue a JWT as if they’d logged in
  const token = jwt.sign({ userId: user._id, role: user.role || "User" }, JWT_SECRET, { expiresIn: "7d" });

  // 4) Respond
  res.json({ success: true, data: user, token });
};

exports.changeUserPasswordByNumber = async (req, res) => {
  try {
    const { number } = req.params;
    const { newPassword } = req.body;

    // 1️⃣ Validate inputs
    if (!numberRegex.test(number)) {
      return res.status(400).json({ success: false, error: "Invalid customer number" });
    }
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        success: false,
        error: "New password must be at least 6 characters long",
      });
    }

    // 2️⃣ Find user by number
    const user = await User.findOne({ number: Number(number) });
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    // 3️⃣ Hash and update
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true, message: "Password updated successfully" });
  } catch (err) {
    console.error("Admin change password error:", err);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};
