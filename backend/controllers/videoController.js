const Video = require('../models/Video');
const Transcript = require('../models/Transcript');
const Summary = require('../models/Summary');
const Analysis = require('../models/Analysis');
const pythonService = require('../services/pythonService');
const fileService = require('../services/fileService');

// Upload video
exports.uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }

    const video = new Video({
      filename: req.file.filename,
      originalName: req.file.originalname,
      filepath: req.file.path,
      size: req.file.size,
      format: req.file.mimetype
    });

    await video.save();

    res.status(201).json({
      message: 'Video uploaded successfully',
      videoId: video._id,
      filename: video.filename
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload video', message: error.message });
  }
};

// Process video
exports.processVideo = async (req, res) => {
  try {
    const { videoId } = req.params;
    const { noiseReduction = false, emotionDetection = true } = req.body;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Update status
    video.processingStatus = 'processing';
    await video.save();

    // Process video using Python
    const result = await pythonService.processVideo(
      video.filepath,
      videoId,
      noiseReduction,
      emotionDetection
    );

    // Save transcript
    const transcript = new Transcript({
      videoId: video._id,
      rawTranscript: result.rawTranscript,
      timeAlignedTranscript: result.timeAlignedTranscript,
      speakerWiseConversation: result.speakerWiseConversation,
      speakerCount: result.speakerCount,
      totalDuration: result.totalDuration,
      wordCount: result.wordCount,
      sentenceCount: result.sentenceCount
    });

    await transcript.save();

    // Save analysis
    const analysis = new Analysis({
      videoId: video._id,
      transcriptId: transcript._id,
      speakerStats: result.speakerStats,
      emotionDistribution: result.emotionDistribution,
      timeDistribution: result.timeDistribution,
      conversationFlow: result.conversationFlow
    });

    await analysis.save();

    // Update video status
    video.processed = true;
    video.processingStatus = 'completed';
    video.duration = result.totalDuration;
    await video.save();

    res.json({
      message: 'Video processed successfully',
      videoId: video._id,
      transcriptId: transcript._id,
      analysisId: analysis._id
    });
  } catch (error) {
    console.error('Processing error:', error);
    
    // Update video status to failed
    const video = await Video.findById(req.params.videoId);
    if (video) {
      video.processingStatus = 'failed';
      video.errorMessage = error.message;
      await video.save();
    }

    res.status(500).json({ error: 'Failed to process video', message: error.message });
  }
};

// Generate summary
exports.generateSummary = async (req, res) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const transcript = await Transcript.findOne({ videoId: video._id });
    if (!transcript) {
      return res.status(404).json({ error: 'Transcript not found. Please process the video first.' });
    }

    // Generate summary using Python
    const summaryResult = await pythonService.generateSummary(transcript.rawTranscript);

    // Save summary
    const summary = new Summary({
      videoId: video._id,
      transcriptId: transcript._id,
      shortSummary: summaryResult.shortSummary,
      detailedSummary: summaryResult.detailedSummary,
      bulletPoints: summaryResult.bulletPoints,
      keywords: summaryResult.keywords,
      mainTopics: summaryResult.mainTopics
    });

    await summary.save();

    res.json({
      message: 'Summary generated successfully',
      summaryId: summary._id,
      summary: summaryResult
    });
  } catch (error) {
    console.error('Summary generation error:', error);
    res.status(500).json({ error: 'Failed to generate summary', message: error.message });
  }
};

// Get video details
exports.getVideoDetails = async (req, res) => {
  try {
    const { videoId } = req.params;
    const video = await Video.findById(videoId);

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    res.json(video);
  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({ error: 'Failed to get video details', message: error.message });
  }
};

// Get transcript
exports.getTranscript = async (req, res) => {
  try {
    const { videoId } = req.params;
    const transcript = await Transcript.findOne({ videoId });

    if (!transcript) {
      return res.status(404).json({ error: 'Transcript not found' });
    }

    res.json(transcript);
  } catch (error) {
    console.error('Get transcript error:', error);
    res.status(500).json({ error: 'Failed to get transcript', message: error.message });
  }
};

// Get summary
exports.getSummary = async (req, res) => {
  try {
    const { videoId } = req.params;
    const summary = await Summary.findOne({ videoId });

    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }

    res.json(summary);
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: 'Failed to get summary', message: error.message });
  }
};

// Get analysis
exports.getAnalysis = async (req, res) => {
  try {
    const { videoId } = req.params;
    const analysis = await Analysis.findOne({ videoId });

    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    res.json(analysis);
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ error: 'Failed to get analysis', message: error.message });
  }
};
