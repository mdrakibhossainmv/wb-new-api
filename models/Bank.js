const mongoose = require("mongoose");

const bankSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      unique: true,
      required: [true, "Number is required"],
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      required: [true, "User ID is required"],
    },

    method: {
      type: String,
      enum: ["bkash", "nagad", "bank"],
      required: [true, "Payment method is required"],
    },

    accountNumber: { type: String, required: [true, "Account number is required"] },
    accountHolder: { type: String, required: false },
    bankName: { type: String, required: false },
    branchName: { type: String, required: false },

    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bank", bankSchema);
