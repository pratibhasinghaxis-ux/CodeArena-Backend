import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function CreateRoom() {
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Login nahi hai to wapas login page bhejo
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/');
    }
  }, [navigate]);

  const handleCreateRoom = async () => {
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'https://codearena-backend-61rj.onrender.com/api/rooms/create',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setRoomCode(res.data.room.roomCode);
      localStorage.setItem('roomCode', res.data.room.roomCode);
    } catch (err) {
      setError(err.response?.data?.message || 'Room nahi ban paya, dobara try karo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* LEFT SIDE — heading */}
      <div className="login-hero">
        <div className="brand-tag">● CodeArena</div>
        <div className="eyebrow">— START A BATTLE</div>

        <h1 className="hero-title">
          Ek code.<br />
          Teen players.<br />
          <span className="highlight">Ek hi winner.</span>
        </h1>
      </div>

      {/* RIGHT SIDE — create room card */}
      <div className="login-form-side">
        <div className="login-card">
          <h2>Create Room</h2>
          <p className="login-subtext">Click below to generate a Code</p>

          <button onClick={handleCreateRoom} className="login-btn" disabled={loading}>
            {loading ? 'Ban raha hai...' : 'Create Room'}
          </button>

          {error && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 10 }}>{error}</p>}

          {roomCode && (
            <div className="room-code-box">
              <p className="room-code-label">This Code share with your two friends only:</p>
              <h1 className="room-code-value">{roomCode}</h1>
                            <button
                className="login-btn"
                style={{ marginTop: 20 }}
                onClick={() => navigate('/classroom')}
              >
                Enter In Classroom
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CreateRoom;