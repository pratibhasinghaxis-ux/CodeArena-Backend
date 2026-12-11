const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createRoom, joinRoom, getRoom, getLeaderboard } = require('../controllers/room.controller');

router.post('/create', auth, createRoom);
router.post('/join', auth, joinRoom);
router.get('/:roomCode/leaderboard', auth, getLeaderboard);
router.get('/:roomCode', auth, getRoom);

module.exports = router;