const express = require("express");
const authController = require("../controllers/authController");

const router = express.Router();

router.post("/auth/signup", authController.signUp);
router.post("/auth/signin", authController.signIn);
router.post("/auth/change-password", authController.changePassword);

router.get("/auth/user/:userId", authController.getUser);
router.get("/auth/user", authController.getUsers);

// NEW: search by mobile number
router.get("/auth/user/number/:number", authController.getUserByNumber);

router.put("/auth/user/:id", authController.updateUser);
router.delete("/auth/user/:id", authController.deleteUser);

module.exports = router;
