const mongoose = require('mongoose');

const SummarySchema = new mongoose.Schema({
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
  shortSummary: {
    type: String,
    required: true
  },
  detailedSummary: {
    type: String,
    required: true
  },
  bulletPoints: [{
    type: String
  }],
  keywords: [{
    type: String
  }],
  mainTopics: [{
    type: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Summary', SummarySchema);
