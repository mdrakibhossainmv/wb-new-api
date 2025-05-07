const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { JWT_SECRET } = require("../config");

const nameRegex = /^[A-Za-z. ]+$/; // Enter valid English name!
const numberRegex = /^\d{10,11}$/; // Enter valid Bangladeshi number in English!
const passwordRegex = /^[a-zA-Z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]{6,30}$/; // Password must be at least 6 characters long and only English characters!

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const signUp = async (req, res) => {
  const { name, number, password } = req.body;

  // Validate name
  if (!nameRegex.test(name)) {
    return res.status(400).json({ error: "Enter valid English name!" });
  }

  // Validate number
  if (!numberRegex.test(number)) {
    return res.status(400).json({ error: "Enter valid Bangladeshi number in English!" });
  }

  // Validate password
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ error: "Password must be at least 6 characters long and only English characters!" });
  }

  try {
    // Check if the number is already registered
    let user = await User.findOne({ number });
    if (user) {
      return res.status(400).json({ error: "Number already exists!" });
    }

    // Create a new user
    user = await User.create({
      name,
      number,
      password: await bcrypt.hash(password, 10),
      // "submit" will default to "" as per schema
    });

    const token = generateToken({ userId: user._id });

    res.status(201).json({ token, message: "Successfully registered!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const signIn = async (req, res) => {
  const { number, password } = req.body;

  // Validate number
  if (!numberRegex.test(number)) {
    return res.status(400).json({ error: "Enter valid Bangladeshi number in English!" });
  }

  // Validate password
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ error: "Password must be at least 6 characters long and only English characters!" });
  }

  try {
    const user = await User.findOne({ number });

    if (!user) {
      return res.status(404).json({ error: "User not found!" });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid password!" });
    }

    const token = generateToken({ userId: user._id });
    res.status(200).json({ token, message: "Successfully logged in!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changePassword = async (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;

  if (!isValidObjectId(userId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found!" });
    }

    const validPassword = await bcrypt.compare(currentPassword, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Current password is incorrect!" });
    }

    // Validate new password
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ error: "Password must be at least 6 characters long and only English characters!" });
    }

    // Update password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: "Password changed successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUser = async (req, res) => {
  const { userId } = req.params;
  if (!isValidObjectId(userId)) {
    return res.status(400).json({ error: "Invalid userId" });
  }

  try {
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ userInfo: user, message: "Successfully retrieved user" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10, sort = "-createdAt", startDate, endDate } = req.query;

    const query = {};
    if (search) {
      query.$or = [{ name: { $regex: search, $options: "i" } }, { number: Number(search) || -1 }];
    }
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const totalUsers = await User.countDocuments(query);

    const users = await User.find(query)
      .select("-password")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          totalUsers,
          currentPage: Number(page),
          totalPages: Math.ceil(totalUsers / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const getUserByNumber = async (req, res) => {
  try {
    const { number } = req.params;
    const query = isNaN(Number(number)) ? { number } : { number: Number(number) };

    const user = await User.findOne(query).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    console.error("getUserByNumber:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid user ID" });
    }

    const updateFields = req.body;
    const allowedUpdates = ["name", "number", "status", "loan", "info", "bank", "card", "balance", "notes", "submit"];
    const isValid = Object.keys(updateFields).every((f) => allowedUpdates.includes(f));
    if (!isValid) {
      return res.status(400).json({ success: false, message: "Invalid updates!" });
    }

    const user = await User.findByIdAndUpdate(id, updateFields, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid user ID" });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

module.exports = {
  signUp,
  signIn,
  changePassword,
  getUser,
  getUsers,
  getUserByNumber,
  updateUser,
  deleteUser,
};
