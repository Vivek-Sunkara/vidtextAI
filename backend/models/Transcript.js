const mongoose = require('mongoose');

const TranscriptSchema = new mongoose.Schema({
  videoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Video',
    required: true
  },
  rawTranscript: {
    type: String,
    required: true
  },
  timeAlignedTranscript: [{
    text: String,
    start: Number,
    end: Number,
    confidence: Number
  }],
  speakerWiseConversation: [{
    speaker: String,
    text: String,
    start: Number,
    end: Number,
    emotion: String
  }],
  speakerCount: Number,
  totalDuration: Number,
  wordCount: Number,
  sentenceCount: Number
}, { timestamps: true });

module.exports = mongoose.model('Transcript', TranscriptSchema);
