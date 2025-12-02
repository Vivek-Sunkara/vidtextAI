const Transcript = require('../models/Transcript');
const Summary = require('../models/Summary');
const Analysis = require('../models/Analysis');
const Video = require('../models/Video');
const fileService = require('../services/fileService');
const path = require('path');

// Download PDF
exports.downloadPDF = async (req, res) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);
    const transcript = await Transcript.findOne({ videoId });
    const summary = await Summary.findOne({ videoId });
    const analysis = await Analysis.findOne({ videoId });

    if (!video || !transcript) {
      return res.status(404).json({ error: 'Data not found' });
    }

    const pdfPath = await fileService.generatePDF({
      video,
      transcript,
      summary,
      analysis
    });

    res.download(pdfPath, `vidtext-${videoId}.pdf`, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF', message: error.message });
  }
};

// Download DOCX
exports.downloadDOCX = async (req, res) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);
    const transcript = await Transcript.findOne({ videoId });
    const summary = await Summary.findOne({ videoId });
    const analysis = await Analysis.findOne({ videoId });

    if (!video || !transcript) {
      return res.status(404).json({ error: 'Data not found' });
    }

    const docxPath = await fileService.generateDOCX({
      video,
      transcript,
      summary,
      analysis
    });

    res.download(docxPath, `vidtext-${videoId}.docx`, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
    });
  } catch (error) {
    console.error('DOCX generation error:', error);
    res.status(500).json({ error: 'Failed to generate DOCX', message: error.message });
  }
};

// Download TXT
exports.downloadTXT = async (req, res) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);
    const transcript = await Transcript.findOne({ videoId });
    const summary = await Summary.findOne({ videoId });

    if (!video || !transcript) {
      return res.status(404).json({ error: 'Data not found' });
    }

    const txtPath = await fileService.generateTXT({
      video,
      transcript,
      summary
    });

    res.download(txtPath, `vidtext-${videoId}.txt`, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
    });
  } catch (error) {
    console.error('TXT generation error:', error);
    res.status(500).json({ error: 'Failed to generate TXT', message: error.message });
  }
};

// Download JSON
exports.downloadJSON = async (req, res) => {
  try {
    const { videoId } = req.params;

    const video = await Video.findById(videoId);
    const transcript = await Transcript.findOne({ videoId });
    const summary = await Summary.findOne({ videoId });
    const analysis = await Analysis.findOne({ videoId });

    if (!video || !transcript) {
      return res.status(404).json({ error: 'Data not found' });
    }

    const jsonData = {
      video: {
        id: video._id,
        filename: video.originalName,
        duration: video.duration,
        uploadDate: video.uploadDate
      },
      transcript: {
        raw: transcript.rawTranscript,
        timeAligned: transcript.timeAlignedTranscript,
        speakerWise: transcript.speakerWiseConversation,
        stats: {
          speakerCount: transcript.speakerCount,
          wordCount: transcript.wordCount,
          sentenceCount: transcript.sentenceCount
        }
      },
      summary: summary ? {
        short: summary.shortSummary,
        detailed: summary.detailedSummary,
        bulletPoints: summary.bulletPoints,
        keywords: summary.keywords
      } : null,
      analysis: analysis ? {
        speakerStats: analysis.speakerStats,
        emotionDistribution: analysis.emotionDistribution,
        timeDistribution: analysis.timeDistribution
      } : null
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=vidtext-${videoId}.json`);
    res.json(jsonData);
  } catch (error) {
    console.error('JSON export error:', error);
    res.status(500).json({ error: 'Failed to export JSON', message: error.message });
  }
};
