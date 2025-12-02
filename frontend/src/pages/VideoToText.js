import React, { useState } from 'react';
import VideoUpload from '../components/VideoUpload';
import Loader from '../components/Loader';
import Analytics from '../components/Analytics';
import { videoAPI, downloadAPI } from '../services/api';
import '../styles/VideoToText.css';

const VideoToText = () => {
  const [videoId, setVideoId] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [processingOptions, setProcessingOptions] = useState({
    noiseReduction: false,
    emotionDetection: true
  });

  const handleUploadSuccess = (data) => {
    setVideoId(data.videoId);
    setError(null);
  };

  const handleProcess = async () => {
    if (!videoId) return;

    setProcessing(true);
    setError(null);

    try {
      // Process video
      await videoAPI.processVideo(videoId, processingOptions);

      // Fetch transcript
      const transcriptResponse = await videoAPI.getTranscript(videoId);
      setTranscript(transcriptResponse.data);

      // Fetch analysis
      const analysisResponse = await videoAPI.getAnalysis(videoId);
      setAnalysis(analysisResponse.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Processing failed. Please try again.');
    } finally {
      setProcessing(false);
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
    <div className="video-to-text">
      <div className="page-header">
        <h1>Video to Text Conversion</h1>
        <p>Upload a video to get accurate transcription and speaker analysis</p>
      </div>

      <div className="upload-section">
        <VideoUpload onUploadSuccess={handleUploadSuccess} />

        {videoId && !processing && !transcript && (
          <div className="processing-options">
            <h3>Processing Options</h3>
            <label className="option-label">
              <input
                type="checkbox"
                checked={processingOptions.noiseReduction}
                onChange={(e) =>
                  setProcessingOptions({
                    ...processingOptions,
                    noiseReduction: e.target.checked
                  })
                }
              />
              <span>Apply Noise Reduction</span>
            </label>
            <label className="option-label">
              <input
                type="checkbox"
                checked={processingOptions.emotionDetection}
                onChange={(e) =>
                  setProcessingOptions({
                    ...processingOptions,
                    emotionDetection: e.target.checked
                  })
                }
              />
              <span>Detect Emotions</span>
            </label>
            <button className="btn btn-primary" onClick={handleProcess}>
              Process Video
            </button>
          </div>
        )}
      </div>

      {processing && <Loader message="Processing video... This may take a few minutes." />}

      {error && <div className="error-message">{error}</div>}

      {transcript && (
        <div className="results">
          <div className="download-section">
            <h3>Download Options</h3>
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

          <div className="transcript-section">
            <h2>Raw Transcript</h2>
            <div className="transcript-box">
              <p>{transcript.rawTranscript}</p>
            </div>
          </div>

          <div className="conversation-section">
            <h2>Speaker-wise Conversation</h2>
            <div className="conversation-box">
              {transcript.speakerWiseConversation &&
                transcript.speakerWiseConversation.map((item, index) => (
                  <div key={index} className="conversation-item">
                    <div className="speaker-header">
                      <span className="speaker-label">{item.speaker}</span>
                      <span className="timestamp">
                        {formatTime(item.start)} - {formatTime(item.end)}
                      </span>
                      {item.emotion && (
                        <span className={`emotion-tag emotion-${item.emotion}`}>
                          {item.emotion}
                        </span>
                      )}
                    </div>
                    <p className="speaker-text">{item.text}</p>
                  </div>
                ))}
            </div>
          </div>

          {analysis && <Analytics data={analysis} />}
        </div>
      )}
    </div>
  );
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default VideoToText;
