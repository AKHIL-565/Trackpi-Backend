const express = require('express');
const verifyJwt = require('../middlewares/jwtMiddleware'); 
const jobfairCsvController = require('../controllers/jobfairCsvController')

const router = express.Router()

router.get('/csv-data', verifyJwt, jobfairCsvController.getjobfairCsvFile)
module.exports = router;