const express = require('express');
const router = express.Router();
const { loginWithId } = require('../controllers/auth.controller');

router.post('/login', loginWithId);

module.exports = router;