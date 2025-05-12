const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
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

    amount: { type: Number, required: [true, "Amount is required"] },
    months: { type: Number, required: [true, "Months is required"] },
    installment: { type: Number, required: [true, "Installment is required"] },
    installmentPayment: { type: Number, default: 0 },
    installmentStatus: { type: Boolean, default: false },

    loanStatus: {
      type: String,
      enum: ["LoanPending", "LoanPassed", "LoanAwaiting", "LoanWaiting", "LoanRejected", "PayPending", "PayPassed"],
      default: "LoanPending",
    },
    shotStatus: {
      type: Boolean,
      default: false,
    },
    shotAmount: {
      type: Number,
      default: 0,
    },
    shotInfo: {
      type: String,
      default: "",
    },

    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Loan", loanSchema);
