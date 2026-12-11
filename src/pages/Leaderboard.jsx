import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';

const API = 'https://codearena-backend-61rj.onrender.com';

const formatTime = (totalSeconds) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
};

function Leaderboard() {
  const [board, setBoard] = useState(null);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);
  const navigate = useNavigate();

  const me = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const roomCode = localStorage.getItem('roomCode');

    if (!token) {
      navigate('/');
      return;
    }
    if (!roomCode) {
      setError('Create or join a room first');
      return;
    }

    // 1. First load
    axios
      .get(`${API}/api/rooms/${roomCode}/leaderboard`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => setBoard(res.data.leaderboard))
      .catch((err) => setError(err.response?.data?.message || 'Could not load the leaderboard'));

    // 2. Live updates
    const socket = io(API, { auth: { token } });

    socket.on('connect', () => {
      setLive(true);
      socket.emit('join-room', roomCode);
    });
    socket.on('disconnect', () => setLive(false));
    socket.on('connect_error', () => setLive(false));
    socket.on('leaderboard-update', (data) => setBoard(data));

    return () => socket.disconnect();
  }, [navigate]);

  if (error) {
    return (
      <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
        <p style={{ color: '#ef4444' }}>{error}</p>
      </div>
    );
  }

  if (!board) {
    return <div style={{ textAlign: 'center', marginTop: 60 }}>Loading...</div>;
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 20px' }}>
      <div className="section-label">ROOM {board.roomCode}</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Live Leaderboard</h2>
        <span style={{ fontSize: 13, color: live ? '#22c55e' : '#737373' }}>
          {live ? '● Live' : '● Connecting...'}
        </span>
      </div>

      <p style={{ color: '#a3a3a3', fontSize: 14 }}>
        More problems solved ranks higher. If tied, the lower total time wins.
      </p>

      <table style={{ marginTop: 15 }}>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            {board.problems.map((_, i) => (
              <th key={i}>P{i + 1}</th>
            ))}
            <th>Solved</th>
            <th>Total time</th>
          </tr>
        </thead>
        <tbody>
          {board.rows.map((row, index) => {
            const isMe = me && row.userId === me.id;
            return (
              <tr key={row.userId} style={isMe ? { background: '#14532d' } : {}}>
                <td>{index + 1}</td>
                <td>
                  {row.name}
                  {isMe ? ' (You)' : ''}
                  <div style={{ fontSize: 12, color: '#a3a3a3' }}>
                    {row.platform}: {row.platformId}
                  </div>
                </td>
                {board.problems.map((problemId) => (
                  <td key={problemId} style={{ color: row.solvedProblems.includes(problemId) ? '#22c55e' : '#737373' }}>
                    {row.solvedProblems.includes(problemId) ? '✓' : '–'}
                  </td>
                ))}
                <td>{row.solved}/{board.problems.length}</td>
                <td>{row.solved > 0 ? formatTime(row.totalSeconds) : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default Leaderboard;