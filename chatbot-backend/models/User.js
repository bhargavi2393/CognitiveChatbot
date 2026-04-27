const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  sessionToken: {
    type: String,
    required: true,
    unique: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 30 * 24 * 60 * 60 // 30 days
  },
  expiresAt: {
    type: Date,
    required: true
  },
  ipHash: {
    type: String,
    required: true
  },
  assessmentStarted: {
    type: Boolean,
    default: false
  },
  assessmentCompleted: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('User', userSchema);