const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  platform: {
    type: String,
    enum: ['hackerrank', 'leetcode'],
    required: true
  },
  platformId: {
    type: String,
    required: true,
    trim: true
  }
}, { timestamps: true });

// Ek hi platform+ID combination unique hona chahiye
userSchema.index({ platform: 1, platformId: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);