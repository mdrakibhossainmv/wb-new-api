const mongoose = require("mongoose");

const supportSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: [true, "Number is required"],
      trim: true,
    },

    body: { type: String, required: [true, "Message is required"] },
    contactNumber: { type: String, required: [true, "Contact number is required"] },

    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Support", supportSchema);
