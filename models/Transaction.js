const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: [true, "Number is required"],
      trim: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    image: { type: String, required: [true, "Image is required"] },
    info: { type: String, required: [true, "Info is required"] },
    amount: { type: String, required: [true, "Amount is required"] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
