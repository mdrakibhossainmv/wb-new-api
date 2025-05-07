const mongoose = require("mongoose");
const Banner = require("../models/Banner");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /banner
exports.createBanner = async (req, res) => {
  try {
    const { image, alt } = req.body;

    // Validate
    if (!image) {
      return res.status(400).json({ success: false, error: "Image URL is required" });
    }
    if (typeof alt !== "string" || !alt.trim()) {
      return res.status(400).json({ success: false, error: "Alt text is required" });
    }

    const banner = await Banner.create({ image, alt: alt.trim() });
    res.status(201).json({ success: true, data: banner });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, error: err.message });
    }
    console.error("createBanner:", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// GET /banner
exports.getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: banners });
  } catch (err) {
    console.error("getAllBanners:", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// DELETE /banner/:id
exports.deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, error: "Invalid banner ID" });
    }

    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) {
      return res.status(404).json({ success: false, error: "Banner not found" });
    }

    res.status(200).json({ success: true, message: "Banner deleted" });
  } catch (err) {
    console.error("deleteBanner:", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
};
