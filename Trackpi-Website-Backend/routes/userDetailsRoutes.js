// routes/userDetailsRoutes.js
const express = require("express");
const { getAllUserDetails } = require("../controllers/userDetailsController");

const router = express.Router();

// Endpoint to fetch and combine data from all three collections
router.get("/all", getAllUserDetails);

module.exports = router;