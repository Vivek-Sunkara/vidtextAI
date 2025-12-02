import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Video API
export const videoAPI = {
  // Upload video
  uploadVideo: async (file, onProgress) => {
    const formData = new FormData();
    formData.append('video', file);

    return api.post('/video/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      }
    });
  },

  // Process video
  processVideo: async (videoId, options = {}) => {
    return api.post(`/video/process/${videoId}`, options);
  },

  // Generate summary
  generateSummary: async (videoId) => {
    return api.post(`/video/summary/${videoId}`);
  },

  // Get video details
  getVideoDetails: async (videoId) => {
    return api.get(`/video/${videoId}`);
  },

  // Get transcript
  getTranscript: async (videoId) => {
    return api.get(`/video/${videoId}/transcript`);
  },

  // Get summary
  getSummary: async (videoId) => {
    return api.get(`/video/${videoId}/summary`);
  },

  // Get analysis
  getAnalysis: async (videoId) => {
    return api.get(`/video/${videoId}/analysis`);
  }
};

// Download API
export const downloadAPI = {
  // Download PDF
  downloadPDF: (videoId) => {
    window.open(`${API_BASE_URL}/download/pdf/${videoId}`, '_blank');
  },

  // Download DOCX
  downloadDOCX: (videoId) => {
    window.open(`${API_BASE_URL}/download/docx/${videoId}`, '_blank');
  },

  // Download TXT
  downloadTXT: (videoId) => {
    window.open(`${API_BASE_URL}/download/txt/${videoId}`, '_blank');
  },

  // Download JSON
  downloadJSON: (videoId) => {
    window.open(`${API_BASE_URL}/download/json/${videoId}`, '_blank');
  }
};

export default api;
