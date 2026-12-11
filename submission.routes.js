const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { runSample, submitSolution } = require('../controllers/submission.controller');

router.post('/run', auth, runSample);
router.post('/submit', auth, submitSolution);

module.exports = router;