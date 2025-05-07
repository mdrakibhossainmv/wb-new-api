const mongoose = require("mongoose");

const channelSchema = new mongoose.Schema(
  {
    bkash: {
      type: Number,
      required: [true, "bKash agent number is required"],
      trim: true,
    },
    nagad: {
      type: Number,
      required: [true, "Nagad agent number is required"],
      trim: true,
    },
    provider: {
      type: String,
      required: [true, "Channel provider name is required"],
      unique: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Channel", channelSchema);
