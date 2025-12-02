import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import VideoToText from './pages/VideoToText';
import VideoSummarization from './pages/VideoSummarization';
import './styles/App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/video-to-text" element={<VideoToText />} />
            <Route path="/summarization" element={<VideoSummarization />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
