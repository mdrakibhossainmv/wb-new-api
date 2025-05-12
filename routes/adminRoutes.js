const express = require("express");
const { loginAsUser, changeUserPasswordByNumber } = require("../controllers/adminController");
const router = express.Router();

router.get("/login-as-user", loginAsUser);

router.patch("/change-password/:number", changeUserPasswordByNumber);

module.exports = router;
