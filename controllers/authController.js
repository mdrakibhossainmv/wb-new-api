const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET } = require("../config");

const nameRegex = /^[A-Za-z. ]+$/; // Enter valid English name!
const numberRegex = /^\d{10,11}$/; // Enter valid Bangladeshi number in English!
const passwordRegex = /^[a-zA-Z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]{6,30}$/; // Password must be at least 6 characters long and only English characters!

const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
};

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
    });

    const token = generateToken({ userId: user._id });

    res.status(201).json({ token: token, message: "Successfully registered!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const signIn = async (req, res) => {
  const { number, password } = req.body;

  // Validate email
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

    res.status(200).json({ token: token, message: "Successfully logged!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const changePassword = async (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;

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
  const userId = req.params.userId;

  try {
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ userInfo: user, message: "Successfully get user" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const { search, docStatus, page = 1, limit = 10, sort = "-createdAt", startDate, endDate } = req.query;

    // Construct query conditions
    const query = {};
    if (search) {
      query.$or = [{ name: { $regex: search, $options: "i" } }, { username: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }];
    }
    if (docStatus) query.docStatus = docStatus;
    if (startDate && endDate) {
      query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    // Count total users
    const totalUsers = await User.countDocuments(query);

    // Calculate total number of verified and unverified users
    const totalVerifiedUsers = await User.countDocuments({ ...query, docStatus: "Verified" });
    const totalUnverifiedUsers = await User.countDocuments({ ...query, docStatus: "Unverified" });

    // Calculate total amount of balance
    const totalBalance = await User.aggregate([{ $match: query }, { $group: { _id: null, totalBalance: { $sum: "$balance" } } }]);

    // Fetch users with pagination and sorting
    const users = await User.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          totalUsers,
          totalVerifiedUsers,
          totalUnverifiedUsers,
          totalBalance: totalBalance.length ? totalBalance[0].totalBalance : 0,
          currentPage: page,
          totalPages: Math.ceil(totalUsers / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateFields = req.body;

    // Validate update fields
    const allowedUpdates = ["name", "username", "email", "refer", "balance", "accountStatus", "docStatus", "levelStatus", "userNotes"];
    const isValidOperation = Object.keys(updateFields).every((update) => allowedUpdates.includes(update));
    if (!isValidOperation) {
      return res.status(400).json({ success: false, message: "Invalid updates!" });
    }

    // Find user by ID and update
    const user = await User.findByIdAndUpdate(id, updateFields, { new: true });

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

    // Find user by ID and delete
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
  updateUser,
  deleteUser,
};
