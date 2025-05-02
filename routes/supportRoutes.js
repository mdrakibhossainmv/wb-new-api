const express = require("express");
const router = express.Router();
const controller = require("../controllers/supportController");

// create
router.post("/support", controller.createSupport);

// list + query
router.get("/support", controller.getAllSupports);

// lookup by number (must come before :id)
router.get("/support/number/:number", controller.getSupportByNumber);

// single by id
router.get("/support/:id", controller.getSupportById);

// update notes only
router.patch("/support/:id/notes", controller.updateNotes);

// delete
router.delete("/support/:id", controller.deleteSupport);

module.exports = router;
