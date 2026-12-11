const Room = require('../models/Room');
const Submission = require('../models/Submission');

const buildLeaderboard = async (roomId) => {
  const room = await Room.findById(roomId).populate('members', 'name platform platformId');
  const submissions = await Submission.find({ room: roomId });

  const rows = room.members.map((member) => {
    const mine = submissions.filter((s) => s.user.toString() === member._id.toString());

    // Total time = sum of (solve time - room creation time) for each solved problem
    const totalSeconds = mine.reduce((sum, s) => {
      const seconds = Math.round((s.solvedAt - room.createdAt) / 1000);
      return sum + Math.max(0, seconds);
    }, 0);

    return {
      userId: member._id.toString(),
      name: member.name,
      platform: member.platform,
      platformId: member.platformId,
      solved: mine.length,
      totalSeconds,
      solvedProblems: mine.map((s) => s.problem.toString())
    };
  });

  // More solved first, then less total time
  rows.sort((a, b) => b.solved - a.solved || a.totalSeconds - b.totalSeconds);

  return {
    roomCode: room.roomCode,
    problems: room.problems.map((p) => p.toString()),
    rows
  };
};

module.exports = { buildLeaderboard };