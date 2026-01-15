const express = require("express");
const { getSelection, saveSelection, getSelectedVouchersById } = require("../controllers/selectionController");

const router = express.Router();

router.get("/",getSelection);
router.get("/selected-vouchers/:id", getSelectedVouchersById); // Add this route
router.post("/", saveSelection);

module.exports = router;