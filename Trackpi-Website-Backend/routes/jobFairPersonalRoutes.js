const express = require("express");
const router = express.Router();
const { addJobFair, getJobFairs, deleteJobFair } = require("../controllers/jobFairPersonalController");


router.post("/", addJobFair);


router.get("/getAllUsers", getJobFairs);


router.delete("/:id", deleteJobFair);

module.exports = router;