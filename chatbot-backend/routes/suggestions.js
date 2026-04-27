const express = require('express');
const jwt = require('jsonwebtoken');
const Assessment = require('../models/Assessment');
const User = require('../models/User');
const llmService = require('../services/llmService');

const router = express.Router();

// Middleware to verify token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findOne({ sessionToken: token });
    if (!user) return res.status(401).json({ error: 'Invalid session' });
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Generate suggestions
router.post('/generate', verifyToken, async (req, res) => {
  try {
    const { iqScore, eqScore } = req.body;
    const suggestions = await llmService.generateSuggestions(iqScore, eqScore);
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate suggestions' });
  }
});

// Get suggestions by session
router.get('/:sessionId', verifyToken, async (req, res) => {
  try {
    const assessment = await Assessment.findOne({ sessionToken: req.params.sessionId });
    if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
    
    res.json({ suggestions: assessment.suggestions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve suggestions' });
  }
});

module.exports = router;