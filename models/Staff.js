const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: [true, "Display Name is required"],
      trim: true,
    },
    realName: {
      type: String,
      trim: true,
    },
    passport: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Staff", staffSchema);
