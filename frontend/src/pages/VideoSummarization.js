import React, { useState } from 'react';
import VideoUpload from '../components/VideoUpload';
import Loader from '../components/Loader';
import { videoAPI, downloadAPI } from '../services/api';
import '../styles/VideoSummarization.css';

const VideoSummarization = () => {
  const [videoId, setVideoId] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  const handleUploadSuccess = (data) => {
    setVideoId(data.videoId);
    setError(null);
  };

  const handleGenerateSummary = async () => {
    if (!videoId) return;

    try {
      // First, process the video if not already processed
      setProcessing(true);
      await videoAPI.processVideo(videoId, { emotionDetection: false });
      setProcessing(false);

      // Then generate summary
      setGenerating(true);
      await videoAPI.generateSummary(videoId);

      // Fetch summary
      const summaryResponse = await videoAPI.getSummary(videoId);
      setSummary(summaryResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Summary generation failed. Please try again.');
    } finally {
      setProcessing(false);
      setGenerating(false);
    }
  };

  const handleDownload = (format) => {
    if (!videoId) return;

    switch (format) {
      case 'pdf':
        downloadAPI.downloadPDF(videoId);
        break;
      case 'docx':
        downloadAPI.downloadDOCX(videoId);
        break;
      case 'txt':
        downloadAPI.downloadTXT(videoId);
        break;
      case 'json':
        downloadAPI.downloadJSON(videoId);
        break;
      default:
        break;
    }
  };

  return (
    <div className="video-summarization">
      <div className="page-header">
        <h1>Video Summarization</h1>
        <p>Generate intelligent summaries from your video content</p>
      </div>

      <div className="upload-section">
        <VideoUpload onUploadSuccess={handleUploadSuccess} />

        {videoId && !processing && !generating && !summary && (
          <button className="btn btn-primary btn-large" onClick={handleGenerateSummary}>
            Generate Summary
          </button>
        )}
      </div>

      {(processing || generating) && (
        <Loader
          message={
            processing
              ? 'Processing video...'
              : 'Generating summary... This may take a moment.'
          }
        />
      )}

      {error && <div className="error-message">{error}</div>}

      {summary && (
        <div className="summary-results">
          <div className="download-section">
            <h3>Download Summary</h3>
            <div className="download-buttons">
              <button className="btn-download" onClick={() => handleDownload('pdf')}>
                📄 PDF
              </button>
              <button className="btn-download" onClick={() => handleDownload('docx')}>
                📝 DOCX
              </button>
              <button className="btn-download" onClick={() => handleDownload('txt')}>
                📋 TXT
              </button>
              <button className="btn-download" onClick={() => handleDownload('json')}>
                💾 JSON
              </button>
            </div>
          </div>

          <div className="summary-section">
            <div className="summary-card">
              <h2>Short Summary</h2>
              <p className="summary-text">{summary.shortSummary}</p>
            </div>

            <div className="summary-card">
              <h2>Detailed Summary</h2>
              <p className="summary-text">{summary.detailedSummary}</p>
            </div>

            {summary.bulletPoints && summary.bulletPoints.length > 0 && (
              <div className="summary-card">
                <h2>Key Points</h2>
                <ul className="bullet-list">
                  {summary.bulletPoints.map((point, index) => (
                    <li key={index}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

            {summary.keywords && summary.keywords.length > 0 && (
              <div className="summary-card">
                <h2>Keywords</h2>
                <div className="keywords">
                  {summary.keywords.map((keyword, index) => (
                    <span key={index} className="keyword-tag">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {summary.mainTopics && summary.mainTopics.length > 0 && (
              <div className="summary-card">
                <h2>Main Topics</h2>
                <div className="topics">
                  {summary.mainTopics.map((topic, index) => (
                    <span key={index} className="topic-tag">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoSummarization;
