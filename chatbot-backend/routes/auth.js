const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');

const router = express.Router();

// Generate anonymous token
router.post('/anonymous', async (req, res) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex');
    
    // Check rate limit: max 3 per IP per day (disabled for development)
    // const today = new Date();
    // today.setHours(0, 0, 0, 0);
    // const existingSessions = await User.countDocuments({
    //   ipHash,
    //   createdAt: { $gte: today }
    // });
    
    // if (existingSessions >= 3) {
    //   return res.status(429).json({ error: 'Too many sessions from this IP today' });
    // }
    
    const sessionToken = jwt.sign({ anonymous: true }, process.env.JWT_SECRET || 'secret', { expiresIn: '24h' });
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    const user = new User({
      sessionToken,
      expiresAt,
      ipHash
    });
    
    await user.save();
    
    res.json({ token: sessionToken });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Validate session
router.get('/validate', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = await User.findOne({ sessionToken: token });
    
    if (!user) return res.status(401).json({ error: 'Invalid session' });
    
    res.json({ valid: true, session: { started: user.assessmentStarted, completed: user.assessmentCompleted } });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;