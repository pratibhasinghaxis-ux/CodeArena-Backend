import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Editor from '@monaco-editor/react';

const API = 'https://codearena-backend-61rj.onrender.com/api';

const LANGUAGES = {
  python: {
    label: 'Python',
    monaco: 'python',
    template: `# Use input() to read input and print() to give output\n`
  },
  cpp: {
    label: 'C++',
    monaco: 'cpp',
    template: `#include <iostream>
using namespace std;

int main() {
    // Use cin to read input and cout to give output
    return 0;
}
`
  },
  java: {
    label: 'Java',
    monaco: 'java',
    template: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Use sc to read input and System.out.println to give output
    }
}
`
  },
  javascript: {
    label: 'JavaScript',
    monaco: 'javascript',
    template: `const lines = require('fs').readFileSync(0, 'utf8').split('\\n');
// lines[0] is the first line of input
`
  }
};

const panel = {
  background: '#141414',
  border: '1px solid #262626',
  borderRadius: 8,
  padding: 14,
  marginTop: 14
};

const preStyle = {
  background: '#0d0d0d',
  border: '1px solid #262626',
  borderRadius: 6,
  padding: 10,
  fontSize: 13,
  color: '#e5e5e5',
  whiteSpace: 'pre-wrap',
  margin: '6px 0 0 0'
};

const errPreStyle = { ...preStyle, color: '#f87171' };
const smallLabel = { color: '#a3a3a3', fontSize: 12, margin: '10px 0 0 0' };

function Classroom() {
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [solved, setSolved] = useState([]);
  const navigate = useNavigate();

  const authHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  // Load room + problems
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

    const loadRoom = async () => {
      try {
        const res = await axios.get(`${API}/rooms/${roomCode}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRoom(res.data.room);
        setSolved(JSON.parse(localStorage.getItem(`solved-${roomCode}`) || '[]'));
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load the room');
      }
    };

    loadRoom();
  }, [navigate]);

  const getDraftKey = (r, index, lang) =>
    `draft-${r.roomCode}-${r.problems[index]._id}-${lang}`;

  // Show the saved draft (or the starter template) when problem/language changes
  useEffect(() => {
    if (!room) return;
    const saved = localStorage.getItem(getDraftKey(room, activeIndex, language));
    setCode(saved !== null ? saved : LANGUAGES[language].template);
    setMessage('');
    setRunResult(null);
    setSubmitResult(null);
  }, [room, activeIndex, language]);

  const handleCodeChange = (value) => {
    const newCode = value || '';
    setCode(newCode);
    localStorage.setItem(getDraftKey(room, activeIndex, language), newCode);
  };

  if (error) {
    return (
      <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
        <p style={{ color: '#ef4444' }}>{error}</p>
      </div>
    );
  }

  if (!room) {
    return <div style={{ textAlign: 'center', marginTop: 60 }}>Loading...</div>;
  }

  const problem = room.problems[activeIndex];

  const buildBody = () => ({
    roomCode: room.roomCode,
    problemId: problem._id,
    language,
    code
  });

  const handleRun = async () => {
    setBusy('run');
    setMessage('');
    setRunResult(null);
    setSubmitResult(null);

    try {
      const res = await axios.post(`${API}/submissions/run`, buildBody(), authHeaders());
      setRunResult(res.data.result);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setBusy('');
    }
  };

  const handleSubmit = async () => {
    setBusy('submit');
    setMessage('');
    setRunResult(null);
    setSubmitResult(null);

    try {
      const res = await axios.post(`${API}/submissions/submit`, buildBody(), authHeaders());
      setSubmitResult(res.data);

      if (res.data.allPassed && !solved.includes(problem._id)) {
        const updated = [...solved, problem._id];
        setSolved(updated);
        localStorage.setItem(`solved-${room.roomCode}`, JSON.stringify(updated));
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setBusy('');
    }
  };

  return (
    <div style={{ padding: '25px 30px' }}>
      <div className="section-label">ROOM {room.roomCode}</div>
      <p style={{ color: '#a3a3a3', margin: '0 0 15px 0' }}>
        Players ({room.members.length}/3): {room.members.map((m) => m.name).join(', ')}
      </p>

      {/* Problem tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {room.problems.map((p, index) => (
          <button
            key={p._id}
            onClick={() => setActiveIndex(index)}
            style={{
              background: index === activeIndex ? '#16a34a' : '#141414',
              color: index === activeIndex ? '#000' : '#22c55e',
              border: '1px solid #22c55e'
            }}
          >
            Problem {index + 1}{solved.includes(p._id) ? ' ✓' : ''}
          </button>
        ))}
      </div>

      <div className="solve-layout">
        {/* LEFT: problem */}
        <div className="solve-problem">
          <div className="step-number">{problem.difficulty.toUpperCase()}</div>
          <h2 style={{ marginTop: 0 }}>{problem.title}</h2>
          <p>{problem.description}</p>

          <p style={{ color: '#a3a3a3', fontSize: 13, marginBottom: 4 }}>Input: {problem.inputFormat}</p>
          <p style={{ color: '#a3a3a3', fontSize: 13, marginTop: 0 }}>Output: {problem.outputFormat}</p>

          <pre className="sample-box">
{`Sample Input:\n${problem.sampleInput}\n\nSample Output:\n${problem.sampleOutput}`}
          </pre>
        </div>

        {/* RIGHT: editor + results */}
        <div className="solve-editor">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={{ maxWidth: 180 }}
            >
              {Object.entries(LANGUAGES).map(([key, lang]) => (
                <option key={key} value={key}>{lang.label}</option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={handleRun}
                disabled={busy !== ''}
                style={{ background: '#141414', color: '#22c55e', border: '1px solid #22c55e' }}
              >
                {busy === 'run' ? 'Running...' : 'Run'}
              </button>
              <button onClick={handleSubmit} disabled={busy !== ''}>
                {busy === 'submit' ? 'Checking...' : 'Submit'}
              </button>
            </div>
          </div>

          <Editor
            height="380px"
            theme="vs-dark"
            language={LANGUAGES[language].monaco}
            value={code}
            onChange={handleCodeChange}
            options={{ fontSize: 15, minimap: { enabled: false }, automaticLayout: true }}
          />

          {message && <p style={{ color: '#facc15', fontSize: 13, marginTop: 10 }}>{message}</p>}

          {/* RUN result */}
          {runResult && (
            <div style={panel}>
              <p style={{ margin: 0, fontWeight: 700, color: '#22c55e' }}>{runResult.verdict}</p>

              {runResult.compileOutput && <pre style={errPreStyle}>{runResult.compileOutput}</pre>}
              {runResult.stderr && <pre style={errPreStyle}>{runResult.stderr}</pre>}

              <p style={smallLabel}>Your output</p>
              <pre style={preStyle}>{runResult.stdout || '(no output)'}</pre>

              <p style={smallLabel}>Expected output (sample)</p>
              <pre style={preStyle}>{problem.sampleOutput}</pre>
            </div>
          )}

          {/* SUBMIT result */}
          {submitResult && (
            <div style={panel}>
              <p
                style={{
                  margin: 0,
                  fontWeight: 700,
                  color: submitResult.allPassed ? '#22c55e' : '#f87171'
                }}
              >
                {submitResult.allPassed
                  ? 'All test cases passed. Problem solved!'
                  : `${submitResult.passedCount}/${submitResult.total} test cases passed`}
              </p>

              {submitResult.results.map((r) => (
                <p
                  key={r.testCase}
                  style={{ margin: '8px 0 0 0', fontSize: 14, color: r.passed ? '#22c55e' : '#f87171' }}
                >
                  Test case {r.testCase}: {r.passed ? 'Passed ✓' : `Failed ✗ (${r.verdict})`}
                </p>
              ))}

              {submitResult.errorOutput && <pre style={errPreStyle}>{submitResult.errorOutput}</pre>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Classroom;