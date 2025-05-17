const express = require("express");
const { loginAsUser, changeUserPasswordByNumber, getMetrics, getStaffCount } = require("../controllers/adminController");
const router = express.Router();

router.get("/login-as-user", loginAsUser);

router.patch("/change-password/:number", changeUserPasswordByNumber);

router.get("/metrics", getMetrics);

router.get("/staff/count", getStaffCount);

module.exports = router;
