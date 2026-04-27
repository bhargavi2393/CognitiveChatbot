const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
  sessionToken: {
    type: String,
    required: true,
    ref: 'User'
  },
  iqScore: {
    type: Number,
    required: true
  },
  eqScore: {
    type: Number,
    required: true
  },
  eqSubscales: {
    type: Object,
    default: {}
  },
  eqFactors: {
    type: Object,
    default: {}
  },
  iqAnswers: [{
    questionId: String,
    answer: mongoose.Schema.Types.Mixed,
    timeTaken: Number
  }],
  eqAnswers: [{
    questionId: String,
    answer: mongoose.Schema.Types.Mixed,
    timeTaken: Number
  }],
  timeTaken: {
    type: Number,
    required: true
  },
  suggestions: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Assessment', assessmentSchema);