const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: true
  },
  transcriptId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transcript',
    required: true
  },
  speakerStats: [{
    speaker: String,
    speakingTime: Number,
    wordCount: Number,
    sentenceCount: Number,
    percentage: Number
  }],
  emotionDistribution: {
    happy: Number,
    sad: Number,
    angry: Number,
    neutral: Number,
    surprised: Number,
    fearful: Number
  },
  timeDistribution: {
    speech: Number,
    silence: Number
  },
  conversationFlow: [{
    timestamp: Number,
    speaker: String,
    duration: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('Analysis', AnalysisSchema);
