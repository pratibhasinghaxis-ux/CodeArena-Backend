const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Room = require('./models/Room');
const { buildLeaderboard } = require('./utils/leaderboard');

const setupSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000' }
  });

  // Only logged-in users can connect
  io.use((socket, next) => {
    try {
      const decoded = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join-room', async (roomCode) => {
      try {
        const code = String(roomCode || '').toUpperCase();
        const room = await Room.findOne({ roomCode: code });
        if (!room) return;

        const isMember = room.members.some((m) => m.toString() === socket.userId);
        if (!isMember) return;

        socket.join(code);

        // Send the latest leaderboard to everyone in the room
        const board = await buildLeaderboard(room._id);
        io.to(code).emit('leaderboard-update', board);
      } catch (error) {
        console.error('Socket join-room error:', error.message);
      }
    });
  });

  return io;
};

module.exports = setupSocket;