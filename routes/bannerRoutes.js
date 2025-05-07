const express = require("express");
const router = express.Router();
const bannerController = require("../controllers/bannerController");

router.post("/banner", bannerController.createBanner);
router.get("/banner", bannerController.getAllBanners);
router.delete("/banner/:id", bannerController.deleteBanner);

module.exports = router;
