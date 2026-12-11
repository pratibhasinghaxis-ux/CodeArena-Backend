import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function JoinRoom() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/');
    }
  }, [navigate]);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'https://codearena-backend-61rj.onrender.com/api/rooms/join',
        { roomCode: code },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      localStorage.setItem('roomCode', res.data.room.roomCode);
      navigate('/classroom');
    } catch (err) {
      setError(err.response?.data?.message || 'Room join nahi ho paya, dobara try karo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="brand-tag">● CodeArena</div>
        <div className="eyebrow">— JOIN THE BATTLE</div>

        <h1 className="hero-title">
          Code mila?<br />
          Ab bas<br />
          <span className="highlight">andar aa jao.</span>
        </h1>
      </div>

      <div className="login-form-side">
        <div className="login-card">
          <h2>Join Room</h2>
          <p className="login-subtext">Paste the room code</p>

          <form onSubmit={handleJoin}>
            <label>Room code</label>
            <input
              type="text"
              placeholder="e.g. 7F3K2Q"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              required
            />

            {error && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 10 }}>{error}</p>}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Join ho raha hai...' : 'Join Classroom'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default JoinRoom;