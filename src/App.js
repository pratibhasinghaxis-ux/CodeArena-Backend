import './App.css';
import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import CreateRoom from './pages/CreateRoom';
import JoinRoom from './pages/JoinRoom';
import Classroom from './pages/ClassRoom';
import Leaderboard from './pages/Leaderboard';

function App() {
  return (
    <BrowserRouter>
      <nav style={{ textAlign: 'center', padding: 15 }}>
        <Link to="/" style={{ margin: 10 }}>Login</Link>
        <Link to="/create-room" style={{ margin: 10 }}>Create Room</Link>
        <Link to="/join-room" style={{ margin: 10 }}>Join Room</Link>
        <Link to="/classroom" style={{ margin: 10 }}>Classroom</Link>
        <Link to="/leaderboard" style={{ margin: 10 }}>Leaderboard</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/create-room" element={<CreateRoom />} />
        <Route path="/join-room" element={<JoinRoom />} />
        <Route path="/classroom" element={<Classroom />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;