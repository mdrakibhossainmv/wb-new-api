const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    number: {
      type: Number,
      unique: true,
      required: [true, "Number is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Disabled", "Suspend"],
      default: "Active",
    },
    loan: {
      type: Boolean,
      default: false,
    },
    info: {
      type: Boolean,
      default: false,
    },
    bank: {
      type: Boolean,
      default: false,
    },
    card: {
      type: Boolean,
      default: false,
    },
    balance: {
      type: Number,
      default: 0,
    },
    submit: {
      type: String,
      default: "",
    },
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
