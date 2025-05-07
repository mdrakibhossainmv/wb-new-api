const express = require("express");
const { createStaff, getAllStaff, getStaffById, deleteStaff } = require("../controllers/staffController");

const router = express.Router();

// create
router.post("/staff", createStaff);

// read all
router.get("/staff", getAllStaff);

// read one
router.get("/staff/:id", getStaffById);

// delete
router.delete("/staff/:id", deleteStaff);

module.exports = router;
