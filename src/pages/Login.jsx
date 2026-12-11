import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('hackerrank');
  const [userId, setUserId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('https://codearena-backend-61rj.onrender.com/api/auth/login', {
        name,
        platform,
        platformId: userId
      });

      // Token aur user info save karo taaki baad me use ho
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      navigate('/create-room');
    } catch (err) {
      setError(err.response?.data?.message || 'Kuch galat ho gaya, dobara try karo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="login-page">
        {/* LEFT SIDE — branding/detail */}
        <div className="login-hero">
          <div className="brand-tag">● CodeArena</div>
          <div className="eyebrow">— LIVE CODING ROOMS</div>

          <h1 className="hero-title">
            Same problem.<br />
            Same clock.<br />
            <span className="highlight">Bragging rights</span> on the line.
          </h1>

          <p className="hero-subtext">
            Create a  room , and send the generated code with your two friends , competete with them and see who is the best Problem Solver.
          </p>
        </div>

        {/* RIGHT SIDE — login form */}
        <div className="login-form-side">
          <div className="login-card">
            <h2>Login</h2>
            <p className="login-subtext">Login with HakerRank or LeetCode</p>

            <form onSubmit={handleSubmit}>
              <label>Enter Your Name</label>
              <input
                type="text"
                placeholder="e.g. Pratibha"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Platform</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                <option value="hackerrank">HackerRank</option>
                <option value="leetcode">LeetCode</option>
              </select>

              <label>Your ID</label>
              <input
                type="text"
                placeholder="e.g. pratibha_singh"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
              />

              {error && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 10 }}>{error}</p>}

              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ROOM LANES — waiting status */}
      <div className="room-lanes-section">
        <div className="section-label">ROOM LANES</div>

        <div className="lanes-box">
          <div className="lane-row">
            <div className="lane-left">
              <span className="lane-avatar">—</span>
              <span className="lane-text">Waiting for host...</span>
            </div>
            <span className="lane-status">● empty</span>
          </div>

          <div className="lane-row">
            <div className="lane-left">
              <span className="lane-avatar">—</span>
              <span className="lane-text">Waiting for player 2...</span>
            </div>
            <span className="lane-status">● empty</span>
          </div>

          <div className="lane-row">
            <div className="lane-left">
              <span className="lane-avatar">—</span>
              <span className="lane-text">Waiting for player 3...</span>
            </div>
            <span className="lane-status">● empty</span>
          </div>
        </div>

        <div className="steps-row">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Create the room</h3>
            <p>One friend creates a room and gets a 6-character code.</p>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Share the code</h3>
            <p>Send it to the other two — they join in one click.</p>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Race the clock</h3>
            <p>Same problem, same timer. First correct submit wins the lane.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;