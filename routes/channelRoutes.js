const express = require("express");
const router = express.Router();
const channelController = require("../controllers/channelController");

// GET  /channel/:id
router.get("/channel/:id", channelController.getChannelById);

// PUT  /channel/:id
router.put("/channel/:id", channelController.updateChannel);

module.exports = router;
