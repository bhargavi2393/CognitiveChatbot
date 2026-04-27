const express = require('express');
const jwt = require('jsonwebtoken');
const Assessment = require('../models/Assessment');
const User = require('../models/User');
const assessmentService = require('../services/assessmentService');
const llmService = require('../services/llmService');

const router = express.Router();

// Middleware to verify token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ sessionToken: token });
    if (!user) return res.status(401).json({ error: 'Invalid session' });
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Start assessment (IQ or EQ)
router.get('/start', verifyToken, async (req, res) => {
  try {
    const assessmentType = req.query.type || 'iq'; // 'iq' or 'eq'
    
    // Initialize assessment data if not exists
    if (!global.assessmentData) global.assessmentData = {};
    if (!global.assessmentData[req.user.sessionToken]) {
      global.assessmentData[req.user.sessionToken] = { 
        iqAnswers: [], 
        eqAnswers: [], 
        iqStarted: false,
        eqStarted: false,
        startTime: Date.now() 
      };
    }
    
    const data = global.assessmentData[req.user.sessionToken];
    
    // Check if this assessment already started
    if (assessmentType === 'iq' && data.iqStarted) {
      return res.status(400).json({ error: 'IQ Assessment already started' });
    }
    if (assessmentType === 'eq' && data.eqStarted) {
      return res.status(400).json({ error: 'EQ Assessment already started' });
    }
    
    // Mark assessment as started
    if (assessmentType === 'iq') {
      data.iqStarted = true;
    } else {
      data.eqStarted = true;
    }
    
    const firstQuestion = assessmentService.getFirstQuestion(assessmentType);
    if (!firstQuestion) {
      return res.status(500).json({ error: 'No questions available' });
    }
    
    // Format question for frontend
    const formattedQuestion = {
      id: firstQuestion.id,
      type: firstQuestion.type,
      question: firstQuestion.stem || firstQuestion.question,
      options: firstQuestion.options,
      imageUrl: firstQuestion.imageUrl
    };
    
    res.json({ question: formattedQuestion });
  } catch (error) {
    console.error('Start assessment error:', error);
    res.status(500).json({ error: error.message || 'Failed to start assessment' });
  }
});

// Submit answer
router.post('/answer', verifyToken, async (req, res) => {
  try {
    const { questionId, answer, timeTaken } = req.body;
    
    // Store answer temporarily (in memory or session)
    if (!global.assessmentData) global.assessmentData = {};
    if (!global.assessmentData[req.user.sessionToken]) {
      global.assessmentData[req.user.sessionToken] = { iqAnswers: [], eqAnswers: [], startTime: Date.now() };
    }
    
    const data = global.assessmentData[req.user.sessionToken];
    const isIQ = assessmentService.isIQQuestion(questionId);
    const answers = isIQ ? data.iqAnswers : data.eqAnswers;
    
    answers.push({ questionId, answer, timeTaken });
    
    const nextQuestion = assessmentService.getNextQuestion(questionId, answers.length);
    
    if (nextQuestion) {
      const formattedQuestion = {
        id: nextQuestion.id,
        type: nextQuestion.type,
        question: nextQuestion.stem || nextQuestion.question,
        options: nextQuestion.options,
        imageUrl: nextQuestion.imageUrl
      };
      res.json({ nextQuestion: formattedQuestion });
    } else {
      res.json({ nextQuestion: null });
    }
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: error.message || 'Failed to submit answer' });
  }
});

// Complete IQ assessment only
router.post('/complete-iq', verifyToken, async (req, res) => {
  try {
    const data = global.assessmentData[req.user.sessionToken];
    if (!data) return res.status(400).json({ error: 'No assessment data' });
    
    if (!data.iqStarted || data.iqAnswers.length === 0) {
      return res.status(400).json({ error: 'No IQ assessment data' });
    }
    
    const iqScore = assessmentService.calculateIQScore(data.iqAnswers);
    
    // Generate IQ-only suggestions
    const iqSuggestions = await llmService.generateIQSuggestions(iqScore);
    
    res.json({ iqScore, suggestions: iqSuggestions, type: 'iq' });
  } catch (error) {
    console.error('Complete IQ assessment error:', error);
    res.status(500).json({ error: error.message || 'Failed to complete IQ assessment' });
  }
});

// Complete EQ assessment only
router.post('/complete-eq', verifyToken, async (req, res) => {
  try {
    const data = global.assessmentData[req.user.sessionToken];
    if (!data) return res.status(400).json({ error: 'No assessment data' });
    
    if (!data.eqStarted || data.eqAnswers.length === 0) {
      return res.status(400).json({ error: 'No EQ assessment data' });
    }
    
    const eqScoreResult = assessmentService.calculateEQScore(data.eqAnswers);
    const eqScore = eqScoreResult.total;
    
    // Generate EQ-only suggestions
    const eqSuggestions = await llmService.generateEQSuggestions(eqScoreResult);
    
    res.json({ eqScore, suggestions: eqSuggestions, eqDetail: eqScoreResult, type: 'eq' });
  } catch (error) {
    console.error('Complete EQ assessment error:', error);
    res.status(500).json({ error: error.message || 'Failed to complete EQ assessment' });
  }
});

module.exports = router;