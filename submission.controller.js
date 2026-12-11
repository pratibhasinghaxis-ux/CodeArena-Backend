const { buildLeaderboard } = require('../utils/leaderboard');
const Room = require('../models/Room');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const { runCode } = require('../utils/judge0');

const normalize = (text) => (text || '').replace(/\r\n/g, '\n').trim();

// Common checks for both Run and Submit
const loadContext = async (req) => {
  const { roomCode, problemId, language, code } = req.body;

  if (!roomCode || !problemId || !language || !code || !code.trim()) {
    return { error: [400, 'Room code, problem, language and code are required'] };
  }
  if (code.length > 20000) {
    return { error: [400, 'Code is too long'] };
  }

  const room = await Room.findOne({ roomCode: roomCode.toUpperCase() });
  if (!room) return { error: [404, 'Room not found'] };

  const isMember = room.members.some((m) => m.toString() === req.userId);
  if (!isMember) return { error: [403, 'You are not a member of this room'] };

  const belongsToRoom = room.problems.some((p) => p.toString() === problemId);
  if (!belongsToRoom) return { error: [400, 'This problem is not part of this room'] };

  const problem = await Problem.findById(problemId);
  if (!problem) return { error: [404, 'Problem not found'] };

  return { room, problem, language, code };
};

// RUN: only the sample input, nothing is saved
const runSample = async (req, res, next) => {
  try {
    const ctx = await loadContext(req);
    if (ctx.error) {
      return res.status(ctx.error[0]).json({ status: 'error', message: ctx.error[1] });
    }

    const result = await runCode({
      code: ctx.code,
      language: ctx.language,
      stdin: ctx.problem.sampleInput
    });

    res.status(200).json({
      status: 'ok',
      result: {
        verdict: result.verdict,
        stdout: result.stdout,
        stderr: result.stderr.slice(0, 600),
        compileOutput: result.compileOutput.slice(0, 600)
      }
    });
  } catch (error) {
    next(error);
  }
};

// SUBMIT: all test cases, must pass every one to count as solved
const submitSolution = async (req, res, next) => {
  try {
    const ctx = await loadContext(req);
    if (ctx.error) {
      return res.status(ctx.error[0]).json({ status: 'error', message: ctx.error[1] });
    }

    const testCases = ctx.problem.testCases;
    const results = [];
    let passedCount = 0;
    let errorOutput = '';
    let stopped = false;

    for (let i = 0; i < testCases.length; i++) {
      if (stopped) {
        results.push({ testCase: i + 1, passed: false, verdict: 'Not run' });
        continue;
      }

      const r = await runCode({
        code: ctx.code,
        language: ctx.language,
        stdin: testCases[i].input
      });

      const ranOk = r.statusId === 3;
      const passed = ranOk && normalize(r.stdout) === normalize(testCases[i].expectedOutput);
      const verdict = passed ? 'Passed' : ranOk ? 'Wrong Answer' : r.verdict;

      if (passed) passedCount++;

      // Show compile/runtime error text once (never the hidden inputs or outputs)
      if (!passed && !errorOutput) {
        errorOutput = (r.compileOutput || r.stderr || '').slice(0, 600);
      }

      results.push({ testCase: i + 1, passed, verdict });

      // Compilation error will repeat for every test case, so stop early
      if (r.statusId === 6) stopped = true;
    }

    const allPassed = passedCount === testCases.length;
    let firstSolve = false;

        if (allPassed) {
      const existing = await Submission.findOne({
        user: req.userId,
        room: ctx.room._id,
        problem: ctx.problem._id
      });

      if (!existing) {
        await Submission.create({
          user: req.userId,
          room: ctx.room._id,
          problem: ctx.problem._id,
          language: ctx.language,
          code: ctx.code
        });
        firstSolve = true;

        // Tell everyone in the room about the new ranking
        try {
          const io = req.app.get('io');
          const board = await buildLeaderboard(ctx.room._id);
          io.to(ctx.room.roomCode).emit('leaderboard-update', board);
        } catch (error) {
          console.error('Leaderboard broadcast failed:', error.message);
        }
      }
    }

    res.status(200).json({
      status: 'ok',
      allPassed,
      passedCount,
      total: testCases.length,
      results,
      errorOutput,
      firstSolve
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { runSample, submitSolution };