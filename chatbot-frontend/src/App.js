import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import LandingPage from './LandingPage';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sessionToken, setSessionToken] = useState(null);
  const sessionTokenRef = useRef(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [phase, setPhase] = useState('dashboard'); // dashboard, iq, eq, iq-results, eq-results
  const [showChat, setShowChat] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [iqResults, setIQResults] = useState(null);
  const [eqResults, setEQResults] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const addMessage = (sender, text, imageUrl = null) => {
    setMessages(prev => [...prev, { sender, text, imageUrl, timestamp: new Date() }]);
  };

  const renderMarkdownBold = (text) => {
    if (!text) return text;
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const goHome = () => {
    setShowChat(false);
    setPhase('dashboard');
    setMessages([]);
    setInput('');
    setCurrentQuestion(null);
    setQuestionNumber(0);
  };

  const startIQAssessment = async () => {
    setShowChat(true);
    setMessages([]);
    setQuestionNumber(0);
    setIsTyping(true);
    
    try {
      let token = sessionTokenRef.current || sessionToken;

      // Authenticate user if not already done
      if (!token) {
        const authResponse = await axios.post(`${API_BASE}/auth/anonymous`);
        token = authResponse.data.token;
        setSessionToken(token);
        sessionTokenRef.current = token;
      }

      const response = await axios.get(`${API_BASE}/assessment/start?type=iq`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentQuestion(response.data.question);
      setQuestionNumber(1);
      setPhase('iq');
      addMessage('bot', 'Welcome to the IQ Assessment! 🧠');
      addMessage('bot', 'This section consists of cognitive and pattern recognition tasks. Your answers will assess your logical reasoning, analytical thinking, and problem-solving abilities.');
      addMessage('bot', `Let's begin! Here's your first question:`);
      addMessage('bot', `Question 1: ${response.data.question.question}`, response.data.question.imageUrl);
      // Display options for IQ questions
      if (response.data.question.options) {
        response.data.question.options.forEach((option, index) => {
          addMessage('bot', `${String.fromCharCode(65 + index)}. ${option}`);
        });
        addMessage('bot', 'Please respond with A, B, C, or D.');
      }
    } catch (error) {
      console.error('Start IQ error:', error);
      addMessage('bot', 'Error starting IQ assessment. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const startEQAssessment = async () => {
    setShowChat(true);
    setMessages([]);
    setQuestionNumber(0);
    setIsTyping(true);
    
    try {
      let token = sessionTokenRef.current || sessionToken;

      // Authenticate user if not already done
      if (!token) {
        const authResponse = await axios.post(`${API_BASE}/auth/anonymous`);
        token = authResponse.data.token;
        setSessionToken(token);
        sessionTokenRef.current = token;
      }

      const response = await axios.get(`${API_BASE}/assessment/start?type=eq`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentQuestion(response.data.question);
      setQuestionNumber(1);
      setPhase('eq');
      addMessage('bot', 'Welcome to the EQ Assessment! 💭');
      addMessage('bot', 'This section assesses your Emotional Intelligence - your ability to understand and manage emotions in yourself and others. Your responses will evaluate your self-awareness, empathy, emotional regulation, and social skills.');
      addMessage('bot', `Let's begin! Here's your first question:`);
      addMessage('bot', `Question 1: ${response.data.question.question}`);
      addMessage('bot', 'Please rate on a scale of 1-5 where:');
      addMessage('bot', '1 = Strongly Disagree / Never');
      addMessage('bot', '2 = Disagree / Rarely');
      addMessage('bot', '3 = Neutral / Sometimes');
      addMessage('bot', '4 = Agree / Often');
      addMessage('bot', '5 = Strongly Agree / Always');
      addMessage('bot', 'Please respond with 1, 2, 3, 4, or 5.');
    } catch (error) {
      console.error('Start EQ error:', error);
      addMessage('bot', 'Error starting EQ assessment. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const submitAnswer = async (answer) => {
    if (!currentQuestion) return;

    const token = sessionTokenRef.current || sessionToken;
    if (!token) {
      addMessage('bot', 'Session token missing. Please restart the assessment.');
      return;
    }
    
    setIsTyping(true);
    try {
      const response = await axios.post(`${API_BASE}/assessment/answer`, {
        questionId: currentQuestion.id,
        answer,
        timeTaken: 1000
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Check if IQ assessment reached 16 questions
      if (phase === 'iq' && questionNumber >= 16) {
        // IQ assessment complete at 16 questions
        completeIQAssessment();
      } else if (response.data.nextQuestion) {
        setCurrentQuestion(response.data.nextQuestion);
        setQuestionNumber(prev => prev + 1);
        
        addMessage('bot', `Question ${questionNumber + 1}: ${response.data.nextQuestion.question}`, response.data.nextQuestion.imageUrl);
        
        // Handle different question types
        if (phase === 'eq') {
          addMessage('bot', 'Please rate on a scale of 1-5 where:');
          addMessage('bot', '1 = Strongly Disagree / Never');
          addMessage('bot', '2 = Disagree / Rarely');
          addMessage('bot', '3 = Neutral / Sometimes');
          addMessage('bot', '4 = Agree / Often');
          addMessage('bot', '5 = Strongly Agree / Always');
          addMessage('bot', 'Please respond with 1, 2, 3, 4, or 5.');
        } else if (response.data.nextQuestion.options) {
          response.data.nextQuestion.options.forEach((option, index) => {
            addMessage('bot', `${String.fromCharCode(65 + index)}. ${option}`);
          });
          addMessage('bot', 'Please respond with A, B, C, or D.');
        }
      } else {
        // Assessment complete (no more questions)
        if (phase === 'iq') {
          completeIQAssessment();
        } else if (phase === 'eq') {
          completeEQAssessment();
        }
      }
    } catch (error) {
      console.error('Submit answer error:', error);
      const message = error.response?.data?.error || 'Error submitting answer.';
      addMessage('bot', message);
    }
    setIsTyping(false);
  };

  const completeIQAssessment = async () => {
    const token = sessionTokenRef.current || sessionToken;
    if (!token) {
      addMessage('bot', 'Session token missing. Please restart the assessment.');
      return;
    }

    setIsTyping(true);
    try {
      const response = await axios.post(`${API_BASE}/assessment/complete-iq`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const results = {
        iqScore: response.data.iqScore,
        suggestions: response.data.suggestions
      };
      setIQResults(results);
      setPhase('iq-results');
      addMessage('bot', `🎉 IQ Assessment Complete!`);
      addMessage('bot', `Your IQ Score: ${results.iqScore}/150`);
      addMessage('bot', 'Your personalized cognitive development suggestions are displayed below.');
    } catch (error) {
      console.error('Complete IQ assessment error:', error);
      const message = error.response?.data?.error || 'Error completing IQ assessment.';
      addMessage('bot', message);
    }
    setIsTyping(false);
  };

  const completeEQAssessment = async () => {
    const token = sessionTokenRef.current || sessionToken;
    if (!token) {
      addMessage('bot', 'Session token missing. Please restart the assessment.');
      return;
    }

    setIsTyping(true);
    try {
      const response = await axios.post(`${API_BASE}/assessment/complete-eq`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const results = {
        eqScore: response.data.eqScore,
        suggestions: response.data.suggestions,
        detail: response.data.eqDetail
      };
      setEQResults(results);
      setPhase('eq-results');
      addMessage('bot', `🎉 EQ Assessment Complete!`);
      addMessage('bot', `Your EQ Score: ${results.eqScore}/150`);
      addMessage('bot', 'Your personalized emotional intelligence development suggestions are displayed below.');
    } catch (error) {
      console.error('Complete EQ assessment error:', error);
      const message = error.response?.data?.error || 'Error completing EQ assessment.';
      addMessage('bot', message);
    }
    setIsTyping(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    addMessage('user', input);
    const userInput = input.toLowerCase();
    setInput('');
    
    if ((phase === 'iq' || phase === 'eq')) {
      if (phase === 'iq' && ['a', 'b', 'c', 'd'].includes(userInput)) {
        submitAnswer(userInput.toUpperCase());
      } else if (phase === 'eq' && ['1', '2', '3', '4', '5'].includes(userInput)) {
        submitAnswer(userInput);
      } else {
        const prompt = phase === 'iq' ? 'Please answer with A, B, C, or D.' : 'Please answer with 1, 2, 3, 4, or 5.';
        addMessage('bot', `I did not understand that. ${prompt}`);
      }
    } else {
      addMessage('bot', 'I did not understand that. Please select an assessment to begin.');
    }
  };

  return (
    <div className="App">
      {!showChat ? (
        <LandingPage onStartIQ={startIQAssessment} onStartEQ={startEQAssessment} />
      ) : (
        <div className="chat-container">
          {(phase === 'iq' || phase === 'eq') && (
            <div className="progress-indicator">
              <div className="progress-text">
                Question {questionNumber} of {phase === 'iq' ? '16' : '50'} • {phase === 'iq' ? 'IQ Assessment' : 'EQ Assessment'}
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(questionNumber / (phase === 'iq' ? 16 : 50)) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
          {(phase === 'iq-results' && iqResults) || (phase === 'eq-results' && eqResults) ? (
            <div className="results-panel">
              {phase === 'iq-results' && iqResults && (
                <>
                  <div className="result-card">
                    <div className="result-heading">IQ Assessment Results</div>
                    <div className="result-row"><span className="result-label">IQ Score:</span> <span className="result-value">{iqResults.iqScore}</span></div>
                  </div>
                  <div className="result-card result-suggestions">
                    <div className="result-heading">Cognitive Development Suggestions</div>
                    <div className="suggestion-text">
                      {iqResults.suggestions.split('\n').map((line, index) => (
                        <p key={index}>{renderMarkdownBold(line)}</p>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {phase === 'eq-results' && eqResults && (
                <>
                  <div className="result-card">
                    <div className="result-heading">EQ Assessment Results</div>
                    <div className="result-row"><span className="result-label">EQ Score:</span> <span className="result-value">{eqResults.eqScore}</span></div>
                    {eqResults.detail && eqResults.detail.factors && (
                      <>
                        <div className="result-row"><span className="result-label">Intrapersonal Factor:</span> <span className="result-value">{(eqResults.detail.factors.intrapersonal || 0).toFixed(1)}/5</span></div>
                        <div className="result-row"><span className="result-label">Interpersonal Factor:</span> <span className="result-value">{(eqResults.detail.factors.interpersonal || 0).toFixed(1)}/5</span></div>
                      </>
                    )}
                  </div>
                  <div className="result-card result-suggestions">
                    <div className="result-heading">Emotional Intelligence Development Suggestions</div>
                    <div className="suggestion-text">
                      {eqResults.suggestions.split('\n').map((line, index) => (
                        <p key={index}>{renderMarkdownBold(line)}</p>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="messages">
              {messages.map((msg, index) => (
                <div key={index} className={`message ${msg.sender}`}>
                  <div className="bubble">
                    {msg.imageUrl && (
                      <div className="message-image-container">
                        <img src={`http://localhost:5000${msg.imageUrl}`} alt="Question" className="message-image" />
                      </div>
                    )}
                    {renderMarkdownBold(msg.text)}
                  </div>
                </div>
              ))}
              {isTyping && <div className="message bot"><div className="bubble typing">Typing...</div></div>}
              <div ref={messagesEndRef} />
            </div>
          )}
          <div className="input-container">
            {(phase === 'iq' || phase === 'eq') && (
              <>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={phase === 'iq' ? "Answer with A, B, C, or D..." : "Answer with 1, 2, 3, 4, or 5..."}
                  disabled={isTyping}
                />
                <button onClick={handleSend} disabled={isTyping}>Send</button>
              </>
            )}
            {(phase === 'iq-results' || phase === 'eq-results') && (
              <div className="results-footer">
                <button className="home-button" onClick={goHome}>Back to Home</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
