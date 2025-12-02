import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Perfect Transcription',
      description: 'Word-to-word accurate transcripts using Whisper AI',
      icon: '📝'
    },
    {
      title: 'Speaker Diarization',
      description: 'Identify and separate different speakers automatically',
      icon: '👥'
    },
    {
      title: 'Emotion Detection',
      description: 'Detect emotions in speech for deeper insights',
      icon: '😊'
    },
    {
      title: 'Smart Summarization',
      description: 'Generate concise and detailed summaries with BART AI',
      icon: '📊'
    },
    {
      title: 'Visual Analytics',
      description: 'Beautiful charts showing speaker stats and time distribution',
      icon: '📈'
    },
    {
      title: 'Multiple Exports',
      description: 'Download as PDF, DOCX, TXT, or JSON',
      icon: '💾'
    }
  ];

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Transform Videos into Insights</h1>
          <p className="hero-subtitle">
            Advanced AI-powered video transcription, speaker diarization, and summarization
          </p>
          <div className="hero-buttons">
            <button
              className="btn btn-primary"
              onClick={() => navigate('/video-to-text')}
            >
              Start Transcribing
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate('/summarization')}
            >
              Summarize Video
            </button>
          </div>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Powerful Features</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Upload Video</h3>
            <p>Upload your video file (MP4, AVI, MOV, etc.)</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>AI Processing</h3>
            <p>Our AI analyzes audio, identifies speakers, and transcribes</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Get Results</h3>
            <p>View transcripts, summaries, and analytics instantly</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Download</h3>
            <p>Export in your preferred format (PDF, DOCX, TXT, JSON)</p>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="cta-content">
          <h2>Ready to Get Started?</h2>
          <p>Upload your first video and experience the power of AI</p>
          <button
            className="btn btn-large"
            onClick={() => navigate('/video-to-text')}
          >
            Upload Video Now
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
