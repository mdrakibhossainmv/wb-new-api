const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Staff = require("../models/Staff");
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

exports.getMetrics = async (req, res) => {
  try {
    // 1) parse date filters or default to current month
    const { startDate, endDate } = req.query;
    const now = new Date();
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1);
    // we want end exclusive, so month+1 day 1:
    const end = endDate ? new Date(endDate) : new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // 2) aggregate
    const [result] = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lt: end },
        },
      },
      {
        $facet: {
          totalUsers: [{ $count: "count" }],
          totalLoanApplied: [{ $match: { loan: true } }, { $count: "count" }],
          submittedCount: [{ $match: { submit: { $ne: "" } } }, { $count: "count" }],
          unsubmittedCount: [{ $match: { submit: "" } }, { $count: "count" }],
          submitors: [
            { $match: { submit: { $ne: "" } } },
            {
              $group: {
                _id: "$submit",
                count: { $sum: 1 },
              },
            },
            {
              $project: {
                submitor: "$_id",
                count: 1,
                _id: 0,
              },
            },
          ],
        },
      },
    ]);

    // 3) tidy up defaults (if empty arrays, count = 0)
    const metrics = {
      totalUsers: result.totalUsers[0]?.count || 0,
      totalLoanApplied: result.totalLoanApplied[0]?.count || 0,
      submittedCount: result.submittedCount[0]?.count || 0,
      unsubmittedCount: result.unsubmittedCount[0]?.count || 0,
      submitors: result.submitors,
    };

    return res.json({ success: true, data: metrics });
  } catch (err) {
    console.error("getMetrics:", err);
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

exports.getStaffCount = async (req, res) => {
  try {
    const count = await Staff.countDocuments({});
    return res.json({
      success: true,
      data: { count },
    });
  } catch (err) {
    console.error("getStaffCount:", err);
    return res.status(500).json({
      success: false,
      error: "Could not count staff",
    });
  }
};
