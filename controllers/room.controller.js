const { buildLeaderboard } = require('../utils/leaderboard');
const Room = require('../models/Room');
const Problem = require('../models/Problem');

const MAX_MEMBERS = 3;

// 6-character unique code generate karo
const generateRoomCode = async () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  let exists = true;

  while (exists) {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    exists = await Room.findOne({ roomCode: code });
  }
  return code;
};

//CREATE ROOM
const createRoom = async (req, res, next) => {
  try {
    const roomCode = await generateRoomCode();

    // Database me se random 3 problems chuno
    const randomProblems = await Problem.aggregate([{ $sample: { size: 3 } }]);

    if (randomProblems.length < 3) {
      return res.status(500).json({
        status: 'error',
        message: 'Database me kam se kam 3 problems chahiye. Pehle seed script chalao.'
      });
    }

    const room = await Room.create({
      roomCode,
      host: req.userId,
      members: [req.userId],
      problems: randomProblems.map((p) => p._id)
    });

    res.status(201).json({
      status: 'ok',
      message: 'Room ban gaya',
      room: {
        roomCode: room.roomCode,
        status: room.status,
        memberCount: room.members.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// JOIN ROOM
const joinRoom = async (req, res, next) => {
  try {
    const { roomCode } = req.body;

    if (!roomCode) {
      return res.status(400).json({ status: 'error', message: 'Room code daalo' });
    }

    const room = await Room.findOne({ roomCode: roomCode.toUpperCase() });

    if (!room) {
      return res.status(404).json({ status: 'error', message: 'Ye room code galat hai' });
    }

    const alreadyMember = room.members.some(
      (m) => m.toString() === req.userId
    );

    if (alreadyMember) {
      return res.status(200).json({
        status: 'ok',
        message: 'Aap pehle se is room me ho',
        room: { roomCode: room.roomCode, status: room.status, memberCount: room.members.length }
      });
    }

    if (room.members.length >= MAX_MEMBERS) {
      return res.status(400).json({ status: 'error', message: 'Room full hai (max 3 players)' });
    }

    if (room.status !== 'waiting') {
      return res.status(400).json({ status: 'error', message: 'Is room me competition already start ho chuka hai' });
    }

    room.members.push(req.userId);
    await room.save();

    res.status(200).json({
      status: 'ok',
      message: 'Room join ho gaya',
      room: { roomCode: room.roomCode, status: room.status, memberCount: room.members.length }
    });
  } catch (error) {
    next(error);
  }
};
// ROOM KI DETAILS + PROBLEMS
const getRoom = async (req, res, next) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.roomCode.toUpperCase() })
      .populate('members', 'name platform platformId')
      .populate('problems', '-testCases');

    if (!room) {
      return res.status(404).json({ status: 'error', message: 'Room nahi mila' });
    }

    const isMember = room.members.some((m) => m._id.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ status: 'error', message: 'Aap is room ke member nahi ho' });
    }

    res.status(200).json({ status: 'ok', room });
  } catch (error) {
    next(error);
  }
};
// LEADERBOARD
const getLeaderboard = async (req, res, next) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.roomCode.toUpperCase() });

    if (!room) {
      return res.status(404).json({ status: 'error', message: 'Room not found' });
    }

    const isMember = room.members.some((m) => m.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ status: 'error', message: 'You are not a member of this room' });
    }

    const leaderboard = await buildLeaderboard(room._id);
    res.status(200).json({ status: 'ok', leaderboard });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRoom, joinRoom, getRoom, getLeaderboard };