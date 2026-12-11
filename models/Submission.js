const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  language: { type: String, required: true },
  code: { type: String, required: true },
  solvedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// One user can solve a problem only once per room (first solve counts)
submissionSchema.index({ user: 1, room: 1, problem: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);