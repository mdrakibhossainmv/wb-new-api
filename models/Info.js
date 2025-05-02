const mongoose = require("mongoose");

const infoSchema = new mongoose.Schema(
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

    personalInfo: {
      fullName: { type: String, required: [true, "User full name is required"] },
      idNumber: { type: String, required: [true, "User NID number is required"] },
      currentAddress: { type: String, required: [true, "User current address is required"] },
      permanentAddress: { type: String, required: [true, "User permanent address is required"] },
      mobileNumber: { type: String, required: [true, "User mobile number is required"] },
      profession: { type: String, required: [true, "User profession is required"] },
      monthlyIncome: { type: String, required: [true, "User monthly income is required"] },
      dob: { type: String, required: [true, "User date of birth is required"] },
      loanReason: { type: String, required: [true, "Loan reason is required"] },
      selfie: { type: String, required: [true, "User selfie is required"] },
      idFront: { type: String, required: [true, "User ID front image is required"] },
      idBack: { type: String, required: [true, "User ID back image is required"] },
      signature: { type: String, required: [true, "User signature is required"] },
    },

    nomineeInfo: {
      fullName: { type: String, required: [true, "Nominee full name is required"] },
      idNumber: { type: String, required: [true, "Nominee NID number is required"] },
      currentAddress: { type: String, required: [true, "Nominee current address is required"] },
      permanentAddress: { type: String, required: [true, "Nominee permanent address is required"] },
      mobileNumber: { type: String, required: [true, "Nominee mobile number is required"] },
      selfie: { type: String, required: [true, "Nominee selfie is required"] },
      idFront: { type: String, required: [true, "Nominee ID front image is required"] },
      idBack: { type: String, required: [true, "Nominee ID back image is required"] },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Info", infoSchema);
