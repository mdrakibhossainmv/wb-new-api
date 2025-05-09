const mongoose = require("mongoose");
const Info = require("../models/Info");
const User = require("../models/User");

// Helper: validate Mongo ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create a new Info — one per user only
exports.createInfo = async (req, res) => {
  try {
    const { userId } = req.body;

    // 1️⃣ Validate userId
    if (!isValidObjectId(userId)) {
      return res.status(400).json({ success: false, error: "Invalid userId" });
    }

    // 2️⃣ Prevent duplicate Info for same user
    const exists = await Info.findOne({ userId });
    if (exists) {
      return res.status(409).json({ success: false, error: "Info already exists for this user" });
    }

    // 3️⃣ Create the Info document
    const info = await Info.create(req.body);

    // 4️⃣ Mark User.info = true
    const updatedUser = await User.findByIdAndUpdate(userId, { info: true }, { new: true, runValidators: true });

    if (!updatedUser) {
      // (unlikely, since userId was valid) but handle just in case
      return res.status(404).json({ success: false, error: "User not found to update info flag" });
    }

    // 5️⃣ Respond with the new Info
    return res.status(201).json({ success: true, data: info });
  } catch (err) {
    // Any validation or other error
    return res.status(400).json({ success: false, error: err.message });
  }
};

// Get Info by Mongo _id
exports.getInfoById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID" });
    }
    const info = await Info.findById(id);
    if (!info) {
      return res.status(404).json({ success: false, error: "Info not found" });
    }
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Info by its numeric `number` field
exports.getInfoByNumber = async (req, res) => {
  try {
    const num = Number(req.params.number);
    if (isNaN(num)) {
      return res.status(400).json({ success: false, error: "Invalid number" });
    }
    const info = await Info.findOne({ number: num });
    if (!info) {
      return res.status(404).json({ success: false, error: "Info not found" });
    }
    res.json({ success: true, data: info });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// PATCH  /info/:id
exports.updateInfo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID" });
    }

    // Only set the provided paths; runValidators will only check those
    const updated = await Info.findByIdAndUpdate(
      id,
      { $set: req.body },
      {
        new: true,
        runValidators: true,
        context: "query", // ensure update validators run properly
      }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: "Info not found" });
    }

    return res.json({ success: true, data: updated });
  } catch (err) {
    // Mongoose validation errors will bubble here
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    return res.status(500).json({ success: false, error: err.message });
  }
};

// PARTIAL: update only personalInfo
exports.updatePersonal = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID" });
    }

    // Build a $set object that targets each sub-field without wiping out the rest
    const setOps = {};
    for (const [key, val] of Object.entries(req.body)) {
      setOps[`personalInfo.${key}`] = val;
    }

    const updated = await Info.findByIdAndUpdate(id, { $set: setOps }, { new: true, runValidators: true, context: "query" });

    if (!updated) {
      return res.status(404).json({ success: false, error: "Info not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    return res.status(500).json({ success: false, error: err.message });
  }
};

// PARTIAL: update only nomineeInfo
exports.updateNominee = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID" });
    }

    const setOps = {};
    for (const [key, val] of Object.entries(req.body)) {
      setOps[`nomineeInfo.${key}`] = val;
    }

    const updated = await Info.findByIdAndUpdate(id, { $set: setOps }, { new: true, runValidators: true, context: "query" });

    if (!updated) {
      return res.status(404).json({ success: false, error: "Info not found" });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    return res.status(500).json({ success: false, error: err.message });
  }
};

// Delete by _id
exports.deleteInfo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid ID" });
    }
    const deleted = await Info.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Info not found" });
    }
    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
