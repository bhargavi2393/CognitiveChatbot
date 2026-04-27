const Groq = require('groq-sdk');

const generateIQSuggestionPrompt = (iqScore) => {
  return `You are an expert cognitive development and learning specialist.

Assessment Results:
- IQ Score: ${iqScore}/150 (cognitive intelligence)

Based on this IQ score, provide:
1. **Current Cognitive Profile**: Assess what this IQ score indicates about cognitive abilities
2. **Cognitive Strengths**: Identify probable strengths in logical reasoning, pattern recognition, and problem-solving
3. **Learning Recommendations**: Suggest learning styles and approaches that work best for this cognitive profile
4. **Skill Development Areas**: Recommend specific cognitive skills to develop
5. **Career Path Suggestions**: Careers that align well with this cognitive intelligence level
6. **Cognitive Training Activities**: Specific exercises and activities to enhance cognitive abilities
7. **Actionable Next Steps**: Concrete steps they can take to leverage their cognitive strengths

Keep tone encouraging, constructive, and specific to their cognitive profile. Use bold **text** for key headings.`;
};

const generateEQSuggestionPrompt = (eqResult) => {
  const eqScore = eqResult.total;
  const subscales = eqResult.subscales;
  const factors = eqResult.factors;
  
  return `You are an expert in emotional intelligence and interpersonal development.

Assessment Results:
- EQ Score: ${eqScore}/150 (emotional intelligence)

Emotional Intelligence Breakdown:
- Intrapersonal Factor: ${(factors.intrapersonal || 3).toFixed(1)}/5 (self-awareness, self-regulation, self-motivation)
- Interpersonal Factor: ${(factors.interpersonal || 3).toFixed(1)}/5 (empathy, social skills, relationship management)

Key EQ Subscales (1-5 scale):
- Self-Emotion Identification: ${subscales.identification_self?.toFixed(1) || 'N/A'}
- Others-Emotion Identification: ${subscales.identification_others?.toFixed(1) || 'N/A'}
- Use of Emotions in Decision Making: ${subscales.use_decision_making?.toFixed(1) || 'N/A'}
- Self-Regulation: ${subscales.regulation_self?.toFixed(1) || 'N/A'}
- Regulation of Others' Emotions: ${subscales.regulation_others?.toFixed(1) || 'N/A'}
- Self-Motivation: ${subscales.self_motivation?.toFixed(1) || 'N/A'}
- Empathy: ${subscales.empathy?.toFixed(1) || 'N/A'}
- Social Skills: ${subscales.social_skills?.toFixed(1) || 'N/A'}
- Emotional Expressivity: ${subscales.emotional_expressivity?.toFixed(1) || 'N/A'}
- Emotional Awareness: ${subscales.emotional_awareness?.toFixed(1) || 'N/A'}

Based on these detailed results, provide:
1. **Overall EQ Profile**: Summary of their emotional intelligence level
2. **Emotional Strengths**: Key strengths in managing emotions (3-4 points)
3. **Development Opportunities**: Areas for emotional growth (3-4 points)
4. **Interpersonal Effectiveness**: How they likely interact with others
5. **Recommendations for EQ Growth**: Specific practices and activities
6. **Relationship & Communication Tips**: Concrete advice for improving relationships
7. **Career & Leadership Implications**: How EQ affects their professional relationships
8. **Actionable Next Steps**: Concrete steps to improve emotional intelligence

Keep tone encouraging, constructive, and specific to their emotional profile. Use bold **text** for key headings.`;
};

const generateSuggestionPrompt = (iqScore, eqResult) => {
  const eqScore = eqResult.total;
  const subscales = eqResult.subscales;
  const factors = eqResult.factors;
  
  return `You are an expert career and personal development counselor specializing in emotional intelligence.
  
Assessment Results:
- IQ Score: ${iqScore}/150 (cognitive intelligence)
- EQ Score: ${eqScore}/150 (emotional intelligence)

Emotional Intelligence Breakdown:
- Intrapersonal Factor: ${(factors.intrapersonal || 3).toFixed(1)}/5 (self-awareness, self-regulation, self-motivation)
- Interpersonal Factor: ${(factors.interpersonal || 3).toFixed(1)}/5 (empathy, social skills, relationship management)

Key EQ Subscales (1-5 scale):
- Self-Emotion Identification: ${subscales.identification_self?.toFixed(1) || 'N/A'}
- Others-Emotion Identification: ${subscales.identification_others?.toFixed(1) || 'N/A'}
- Use of Emotions in Decision Making: ${subscales.use_decision_making?.toFixed(1) || 'N/A'}
- Self-Regulation: ${subscales.regulation_self?.toFixed(1) || 'N/A'}
- Regulation of Others' Emotions: ${subscales.regulation_others?.toFixed(1) || 'N/A'}
- Self-Motivation: ${subscales.self_motivation?.toFixed(1) || 'N/A'}
- Empathy: ${subscales.empathy?.toFixed(1) || 'N/A'}
- Social Skills: ${subscales.social_skills?.toFixed(1) || 'N/A'}
- Emotional Expressivity: ${subscales.emotional_expressivity?.toFixed(1) || 'N/A'}
- Emotional Awareness: ${subscales.emotional_awareness?.toFixed(1) || 'N/A'}

Based on these detailed results, provide:
1. Overall cognitive and emotional intelligence profile summary
2. Key strengths in emotional competencies (3-4 points)
3. Development opportunities and areas for growth (3-4 points)
4. Personalized recommendations for emotional intelligence development
5. Suggested activities or practices for EQ improvement
6. Career implications and recommended professional development paths
7. Actionable next steps for holistic personal growth

Keep tone encouraging, constructive, and specific to their unique profile.`;
};

const generateIQSuggestions = async (iqScore) => {
  try {
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = generateIQSuggestionPrompt(iqScore);
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant', 
    });
    
    return chatCompletion.choices[0]?.message?.content || 'Unable to generate IQ suggestions';
  } catch (error) {
    console.error('LLM Error (IQ):', error);
    return 'Error generating IQ suggestions. Please try again.';
  }
};

const generateEQSuggestions = async (eqResult) => {
  try {
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = generateEQSuggestionPrompt(eqResult);
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant', 
    });
    
    return chatCompletion.choices[0]?.message?.content || 'Unable to generate EQ suggestions';
  } catch (error) {
    console.error('LLM Error (EQ):', error);
    return 'Error generating EQ suggestions. Please try again.';
  }
};

const generateSuggestions = async (iqScore, eqResult) => {
  try {
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const prompt = generateSuggestionPrompt(iqScore, eqResult);
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant', 
    });
    
    return chatCompletion.choices[0]?.message?.content || 'Unable to generate suggestions';
  } catch (error) {
    console.error('LLM Error:', error);
    return 'Error generating suggestions. Please try again.';
  }
};

module.exports = {
  generateSuggestions,
  generateIQSuggestions,
  generateEQSuggestions
};