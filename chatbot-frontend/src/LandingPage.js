import React from 'react';
import './LandingPage.css';

function LandingPage({ onStartIQ, onStartEQ }) {
  return (
    <div className="landing-page">
      <div className="hero-section">
        <h1 className="hero-title">Cognitive & Emotional Intelligence Assessment</h1>
        <p className="hero-subtitle">
          Discover your cognitive abilities and emotional intelligence through our comprehensive assessment
        </p>
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🧠</div>
          <h3>IQ Assessment</h3>
          <p>Measure your cognitive abilities with scientifically validated questions covering logical reasoning, pattern recognition, and problem-solving skills.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">❤️</div>
          <h3>EQ Assessment</h3>
          <p>Evaluate your emotional intelligence using the Profile of Emotional Competence (PEC) methodology with 50 carefully designed scenarios.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">📊</div>
          <h3>Detailed Analytics</h3>
          <p>Receive comprehensive scores, subscale breakdowns, and factor analysis to understand your strengths and areas for development.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🤖</div>
          <h3>AI-Powered Insights</h3>
          <p>Get personalized recommendations and development suggestions powered by advanced AI analysis of your assessment results.</p>
        </div>
      </div>

      <div className="assessment-info">
        <div className="info-section">
          <h2>What to Expect</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-number">16</span>
              <span className="info-label">IQ Questions</span>
            </div>
            <div className="info-item">
              <span className="info-number">50</span>
              <span className="info-label">EQ Questions</span>
            </div>
            <div className="info-item">
              <span className="info-number">10</span>
              <span className="info-label">EQ Subscales</span>
            </div>
            <div className="info-item">
              <span className="info-number">15-20</span>
              <span className="info-label">Minutes</span>
            </div>
          </div>
        </div>

        <div className="info-section">
          <h2>Assessment Structure</h2>
          <div className="structure-timeline">
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <h4>IQ Assessment</h4>
                <p>Multiple choice questions testing cognitive abilities</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <h4>EQ Assessment</h4>
                <p>Likert scale responses to emotional scenarios</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <h4>Results & Insights</h4>
                <p>Comprehensive analysis with personalized recommendations</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <div className="cta-content">
          <h2>Ready to Begin Your Journey?</h2>
          <p>Choose which assessment you'd like to take or take both for a complete evaluation.</p>
          <div className="button-group">
            <button className="assessment-btn iq-btn" onClick={onStartIQ}>
              🧠 Start IQ Assessment
            </button>
            <button className="assessment-btn eq-btn" onClick={onStartEQ}>
              ❤️ Start EQ Assessment
            </button>
          </div>
          <p className="privacy-note">
            Your responses are anonymous and used only for generating your personalized assessment results.
          </p>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;