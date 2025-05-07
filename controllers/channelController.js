const mongoose = require("mongoose");
const Channel = require("../models/Channel");
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getChannelById = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid channel ID" });
  }
  const channel = await Channel.findById(id);
  if (!channel) {
    return res.status(404).json({ success: false, error: "Channel not found" });
  }
  res.json({ success: true, data: channel });
};

exports.updateChannel = async (req, res) => {
  const { id } = req.params;
  const { provider, bkash, nagad } = req.body;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, error: "Invalid channel ID" });
  }
  if (!provider || typeof bkash !== "number" || typeof nagad !== "number") {
    return res.status(400).json({ success: false, error: "provider, bkash and nagad are required" });
  }

  const channel = await Channel.findByIdAndUpdate(id, { provider, bkash, nagad }, { new: true, runValidators: true });
  if (!channel) {
    return res.status(404).json({ success: false, error: "Channel not found" });
  }
  res.json({ success: true, data: channel });
};
