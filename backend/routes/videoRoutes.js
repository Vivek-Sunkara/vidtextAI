const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const upload = require('../utils/uploadMiddleware');

// Upload video
router.post('/upload', upload.single('video'), videoController.uploadVideo);

// Process video
router.post('/process/:videoId', videoController.processVideo);

// Generate summary
router.post('/summary/:videoId', videoController.generateSummary);

// Get video details
router.get('/:videoId', videoController.getVideoDetails);

// Get transcript
router.get('/:videoId/transcript', videoController.getTranscript);

// Get summary
router.get('/:videoId/summary', videoController.getSummary);

// Get analysis
router.get('/:videoId/analysis', videoController.getAnalysis);

module.exports = router;
