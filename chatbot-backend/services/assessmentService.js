// Assessment Service - Loads ICAR and PEC data from JSON configuration files
const fs = require('fs');
const path = require('path');

// Load assessment data from config files
let iqQuestions = [];
let eqQuestions = [];

try {
  const icarPath = path.join(__dirname, '../config/icar_data.json');
  const pecPath = path.join(__dirname, '../config/pec_data.json');

  // Load IQ questions from ICAR
  if (fs.existsSync(icarPath)) {
    const icarData = JSON.parse(fs.readFileSync(icarPath, 'utf8'));
    // Handle array-wrapped values from R JSON export
    iqQuestions = (icarData.questions || []).map(q => ({
      id: Array.isArray(q.id) ? q.id[0] : q.id,
      type: Array.isArray(q.type) ? q.type[0] : q.type,
      category: Array.isArray(q.category) ? q.category[0] : q.category,
      stem: Array.isArray(q.stem) ? q.stem[0] : q.stem,
      description: Array.isArray(q.description) ? q.description[0] : q.description,
      options: Array.isArray(q.options) ? q.options : q.options,
      correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer[0] : q.correctAnswer,
      difficulty: Array.isArray(q.difficulty) ? q.difficulty[0] : q.difficulty,
      timeLimit: Array.isArray(q.timeLimit) ? q.timeLimit[0] : q.timeLimit,
      cognitive_domain: Array.isArray(q.cognitive_domain) ? q.cognitive_domain[0] : q.cognitive_domain,
      imageUrl: q.imageUrl ? (Array.isArray(q.imageUrl) ? q.imageUrl[0] : q.imageUrl) : undefined
    }));
    console.log(`✓ Loaded ${iqQuestions.length} IQ questions from icar_data.json`);
  } else {
    console.warn('⚠ icar_data.json not found');
  }

  // Load EQ questions from PEC
  if (fs.existsSync(pecPath)) {
    const pecData = JSON.parse(fs.readFileSync(pecPath, 'utf8'));
    eqQuestions = pecData.questions || [];
    console.log(`✓ Loaded ${eqQuestions.length} EQ questions from pec_data.json`);
  } else {
    console.warn('⚠ pec_data.json not found');
  }

  if (iqQuestions.length === 0 || eqQuestions.length === 0) {
    throw new Error(`Insufficient questions loaded: IQ=${iqQuestions.length}, EQ=${eqQuestions.length}`);
  }
} catch (error) {
  console.error('CRITICAL: Error loading assessment data:', error);
  throw new Error('Could not load assessment data from JSON files. Please check if icar_data.json and pec_data.json exist in the config folder.');
}

const getFirstQuestion = (assessmentType = 'iq') => {
  if (assessmentType === 'iq') {
    return iqQuestions[0];
  } else if (assessmentType === 'eq') {
    return eqQuestions[0];
  }
  return null;
};

const isIQQuestion = (questionId) => {
  return iqQuestions.some(q => q.id === questionId);
};


const getNextQuestion = (currentId, answerCount) => {
  const isIQ = isIQQuestion(currentId);
  const questions = isIQ ? iqQuestions : eqQuestions;
  const index = questions.findIndex(q => q.id === currentId);

  if (index >= 0 && index < questions.length - 1) {
    return questions[index + 1];
  } else {
    // End of current assessment
    return null;
  }
};

const calculateIQScore = (answers) => {
  // Score based on correct answers
  let correct = 0;
  let totalAnswered = 0;

  answers.forEach(answer => {
    const question = iqQuestions.find(q => q.id === answer.questionId);
    if (question) {
      totalAnswered++;
      if (answer.answer.toUpperCase() === question.correctAnswer) {
        correct++;
      }
    }
  });

  if (totalAnswered === 0) return 70; // default if no answers
  const percentage = (correct / totalAnswered) * 100;

  // Scale to 50-150 IQ scale (100 = average)
  return Math.round(50 + (percentage / 100) * 100);
};

const calculateEQScore = (answers) => {
  // PEC scoring methodology: 5-point Likert scale with reverse scoring
  // 10 subscales (5 items each), 5 dimensions, 2 macro-factors

  // Initialize subscale scores (10 subscales)
  let subscaleScores = {
    identification_self: [],
    identification_others: [],
    use_decision_making: [],
    regulation_self: [],
    regulation_others: [],
    self_motivation: [],
    empathy: [],
    social_skills: [],
    emotional_expressivity: [],
    emotional_awareness: []
  };

  let totalAnswered = 0;

  answers.forEach(answer => {
    const question = eqQuestions.find(q => q.id === answer.questionId);
    if (question) {
      totalAnswered++;
      let score = parseInt(answer.answer);

      // Apply reverse scoring if needed (20 items are reverse scored)
      if (question.scoring === 'reverse') {
        score = 6 - score; // Reverse: 1->5, 2->4, 3->3, 4->2, 5->1
      }

      // Add to appropriate subscale
      const subscale = question.category;
      if (subscaleScores[subscale]) {
        subscaleScores[subscale].push(score);
      }
    }
  });

  if (totalAnswered === 0) return { total: 70, subscales: {}, factors: {}, rawScore: 0, questionsAnswered: 0 };

  // Calculate subscale averages (1-5 scale, average of 5 items each)
  const subscales = {};
  Object.keys(subscaleScores).forEach(subscale => {
    const scores = subscaleScores[subscale];
    if (scores.length > 0) {
      subscales[subscale] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    } else {
      subscales[subscale] = 3.0; // Default neutral score if no items answered
    }
  });

  // Calculate factor scores (average of subscale scores within each factor)
  const factors = {};

  // Intrapersonal factor: identification_self, use_decision_making, regulation_self, self_motivation, emotional_expressivity, emotional_awareness
  const intrapersonalSubscales = ['identification_self', 'use_decision_making', 'regulation_self', 'self_motivation', 'emotional_expressivity', 'emotional_awareness'];
  const intrapersonalScores = intrapersonalSubscales.map(subscale => subscales[subscale]).filter(score => score !== undefined);
  factors.intrapersonal = intrapersonalScores.length > 0 ? intrapersonalScores.reduce((sum, score) => sum + score, 0) / intrapersonalScores.length : 3.0;

  // Interpersonal factor: identification_others, regulation_others, empathy, social_skills
  const interpersonalSubscales = ['identification_others', 'regulation_others', 'empathy', 'social_skills'];
  const interpersonalScores = interpersonalSubscales.map(subscale => subscales[subscale]).filter(score => score !== undefined);
  factors.interpersonal = interpersonalScores.length > 0 ? interpersonalScores.reduce((sum, score) => sum + score, 0) / interpersonalScores.length : 3.0;

  // Calculate global EQ score (average of two factor scores, scaled to 50-150)
  // PEC factor scores range from 1-5, global score is average of factors scaled to 50-150
  const globalScore = Math.round(50 + ((factors.intrapersonal + factors.interpersonal) / 2 - 1) * (100 / 4));

  return {
    total: Math.max(50, Math.min(150, globalScore)), // Clamp to 50-150 range
    subscales: subscales,
    factors: factors,
    rawScore: totalAnswered,
    questionsAnswered: totalAnswered
  };
};

module.exports = {
  getFirstQuestion,
  getNextQuestion,
  calculateIQScore,
  calculateEQScore,
  isIQQuestion
};