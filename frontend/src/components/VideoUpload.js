import React, { useState } from 'react';
import { videoAPI } from '../services/api';
import '../styles/VideoUpload.css';

const VideoUpload = ({ onUploadSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/mkv', 'video/webm'];
      if (!validTypes.includes(file.type)) {
        setError('Invalid file type. Please upload a video file.');
        return;
      }

      // Validate file size (max 500MB)
      if (file.size > 500 * 1024 * 1024) {
        setError('File size exceeds 500MB limit.');
        return;
      }

      setSelectedFile(file);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a video file first.');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const response = await videoAPI.uploadVideo(selectedFile, (progress) => {
        setUploadProgress(progress);
      });

      if (response.data && response.data.videoId) {
        if (onUploadSuccess) {
          onUploadSuccess(response.data);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="video-upload">
      <div className="upload-area">
        <input
          type="file"
          id="video-file"
          accept="video/*"
          onChange={handleFileSelect}
          disabled={uploading}
        />
        <label htmlFor="video-file" className="file-label">
          {selectedFile ? selectedFile.name : 'Choose Video File'}
        </label>
      </div>

      {selectedFile && !uploading && (
        <button className="upload-btn" onClick={handleUpload}>
          Upload Video
        </button>
      )}

      {uploading && (
        <div className="progress-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <p className="progress-text">{uploadProgress}%</p>
        </div>
      )}

      {error && <p className="error-message">{error}</p>}
    </div>
  );
};

export default VideoUpload;
