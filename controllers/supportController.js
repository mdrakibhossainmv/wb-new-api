const mongoose = require("mongoose");
const Support = require("../models/Support");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create a new support message
exports.createSupport = async (req, res) => {
  const { number, body, contactNumber, notes } = req.body;

  // 1️⃣ Validate required inputs
  if (number == null) {
    return res.status(400).json({ success: false, error: "Number is required" });
  }
  if (typeof number !== "number") {
    return res.status(400).json({ success: false, error: "Number must be numeric" });
  }
  if (!body) {
    return res.status(400).json({ success: false, error: "Message (body) is required" });
  }
  if (!contactNumber) {
    return res.status(400).json({ success: false, error: "Contact number is required" });
  }

  try {
    const support = await Support.create({
      number,
      body,
      contactNumber,
      notes,
    });
    return res.status(201).json({ success: true, data: support });
  } catch (err) {
    // Mongoose validation error
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// Get all supports, with optional ?search, ?number, ?contactNumber
exports.getAllSupports = async (req, res) => {
  try {
    const { search, number, contactNumber } = req.query;
    const query = {};

    if (search) {
      query.body = { $regex: search, $options: "i" };
    }
    if (number != null) {
      const n = Number(number);
      if (!isNaN(n)) query.number = n;
    }
    if (contactNumber) {
      query.contactNumber = contactNumber;
    }

    const list = await Support.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: list });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// Get one by Mongo _id
exports.getSupportById = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid ID" });
  }
  try {
    const doc = await Support.findById(id);
    if (!doc) {
      return res.status(404).json({ success: false, error: "Not found" });
    }
    return res.status(200).json({ success: true, data: doc });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// Get one by its numeric “number” field
exports.getSupportByNumber = async (req, res) => {
  const num = Number(req.params.number);
  if (isNaN(num)) {
    return res.status(400).json({ success: false, error: "Invalid number" });
  }
  try {
    const doc = await Support.findOne({ number: num });
    if (!doc) {
      return res.status(404).json({ success: false, error: "Not found" });
    }
    return res.status(200).json({ success: true, data: doc });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// Update only the notes field
exports.updateNotes = async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid ID" });
  }
  if (notes == null) {
    return res.status(400).json({ success: false, error: "Notes is required" });
  }
  try {
    const updated = await Support.findByIdAndUpdate(id, { notes }, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, error: "Not found" });
    }
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// Delete one record
exports.deleteSupport = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid ID" });
  }
  try {
    const deleted = await Support.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: "Not found" });
    }
    return res.status(200).json({ success: true, message: "Deleted" });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};
