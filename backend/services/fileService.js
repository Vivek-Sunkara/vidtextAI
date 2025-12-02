const fs = require('fs').promises;
const path = require('path');
const PDFDocument = require('pdfkit');
const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');
const config = require('../config/config');

class FileService {
  // Generate PDF
  async generatePDF(data) {
    const { video, transcript, summary, analysis } = data;
    const outputPath = path.join(config.outputDir, `${video._id}.pdf`);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const stream = require('fs').createWriteStream(outputPath);

      doc.pipe(stream);

      // Title
      doc.fontSize(24).text('VidText AI - Video Analysis Report', { align: 'center' });
      doc.moveDown();

      // Video Info
      doc.fontSize(16).text('Video Information', { underline: true });
      doc.fontSize(12).text(`Filename: ${video.originalName}`);
      doc.text(`Duration: ${this.formatDuration(video.duration)}`);
      doc.text(`Upload Date: ${new Date(video.uploadDate).toLocaleString()}`);
      doc.moveDown();

      // Transcript
      doc.fontSize(16).text('Transcript', { underline: true });
      doc.fontSize(10).text(transcript.rawTranscript, { align: 'justify' });
      doc.moveDown();

      // Speaker-wise conversation
      if (transcript.speakerWiseConversation && transcript.speakerWiseConversation.length > 0) {
        doc.addPage();
        doc.fontSize(16).text('Speaker-wise Conversation', { underline: true });
        doc.moveDown();

        transcript.speakerWiseConversation.forEach((item, index) => {
          doc.fontSize(11).fillColor('blue').text(`${item.speaker}:`, { continued: true });
          doc.fillColor('black').text(` ${item.text}`);
          if (item.emotion) {
            doc.fontSize(9).fillColor('gray').text(`[Emotion: ${item.emotion}]`);
          }
          doc.moveDown(0.5);
        });
      }

      // Summary
      if (summary) {
        doc.addPage();
        doc.fontSize(16).fillColor('black').text('Summary', { underline: true });
        doc.moveDown();

        doc.fontSize(14).text('Short Summary:');
        doc.fontSize(11).text(summary.shortSummary);
        doc.moveDown();

        doc.fontSize(14).text('Detailed Summary:');
        doc.fontSize(11).text(summary.detailedSummary);
        doc.moveDown();

        if (summary.bulletPoints && summary.bulletPoints.length > 0) {
          doc.fontSize(14).text('Key Points:');
          summary.bulletPoints.forEach(point => {
            doc.fontSize(11).text(`• ${point}`);
          });
          doc.moveDown();
        }

        if (summary.keywords && summary.keywords.length > 0) {
          doc.fontSize(14).text('Keywords:');
          doc.fontSize(11).text(summary.keywords.join(', '));
        }
      }

      // Analysis
      if (analysis) {
        doc.addPage();
        doc.fontSize(16).text('Analytics', { underline: true });
        doc.moveDown();

        if (analysis.speakerStats && analysis.speakerStats.length > 0) {
          doc.fontSize(14).text('Speaker Statistics:');
          analysis.speakerStats.forEach(stat => {
            doc.fontSize(11).text(`${stat.speaker}: ${this.formatDuration(stat.speakingTime)} (${stat.percentage.toFixed(1)}%)`);
          });
          doc.moveDown();
        }

        if (analysis.emotionDistribution) {
          doc.fontSize(14).text('Emotion Distribution:');
          Object.entries(analysis.emotionDistribution).forEach(([emotion, count]) => {
            doc.fontSize(11).text(`${emotion}: ${count}`);
          });
        }
      }

      doc.end();

      stream.on('finish', () => resolve(outputPath));
      stream.on('error', reject);
    });
  }

  // Generate DOCX
  async generateDOCX(data) {
    const { video, transcript, summary, analysis } = data;
    const outputPath = path.join(config.outputDir, `${video._id}.docx`);

    const children = [];

    // Title
    children.push(
      new Paragraph({
        text: 'VidText AI - Video Analysis Report',
        heading: HeadingLevel.HEADING_1,
        alignment: 'center'
      }),
      new Paragraph({ text: '' })
    );

    // Video Info
    children.push(
      new Paragraph({
        text: 'Video Information',
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph({ text: `Filename: ${video.originalName}` }),
      new Paragraph({ text: `Duration: ${this.formatDuration(video.duration)}` }),
      new Paragraph({ text: `Upload Date: ${new Date(video.uploadDate).toLocaleString()}` }),
      new Paragraph({ text: '' })
    );

    // Transcript
    children.push(
      new Paragraph({
        text: 'Transcript',
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph({ text: transcript.rawTranscript }),
      new Paragraph({ text: '' })
    );

    // Speaker-wise conversation
    if (transcript.speakerWiseConversation && transcript.speakerWiseConversation.length > 0) {
      children.push(
        new Paragraph({
          text: 'Speaker-wise Conversation',
          heading: HeadingLevel.HEADING_2
        })
      );

      transcript.speakerWiseConversation.forEach(item => {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${item.speaker}: `, bold: true }),
              new TextRun({ text: item.text }),
              item.emotion ? new TextRun({ text: ` [${item.emotion}]`, italics: true }) : new TextRun({ text: '' })
            ]
          })
        );
      });
      children.push(new Paragraph({ text: '' }));
    }

    // Summary
    if (summary) {
      children.push(
        new Paragraph({
          text: 'Summary',
          heading: HeadingLevel.HEADING_2
        }),
        new Paragraph({
          text: 'Short Summary:',
          heading: HeadingLevel.HEADING_3
        }),
        new Paragraph({ text: summary.shortSummary }),
        new Paragraph({ text: '' }),
        new Paragraph({
          text: 'Detailed Summary:',
          heading: HeadingLevel.HEADING_3
        }),
        new Paragraph({ text: summary.detailedSummary }),
        new Paragraph({ text: '' })
      );

      if (summary.bulletPoints && summary.bulletPoints.length > 0) {
        children.push(
          new Paragraph({
            text: 'Key Points:',
            heading: HeadingLevel.HEADING_3
          })
        );
        summary.bulletPoints.forEach(point => {
          children.push(new Paragraph({ text: `• ${point}` }));
        });
        children.push(new Paragraph({ text: '' }));
      }

      if (summary.keywords && summary.keywords.length > 0) {
        children.push(
          new Paragraph({
            text: 'Keywords:',
            heading: HeadingLevel.HEADING_3
          }),
          new Paragraph({ text: summary.keywords.join(', ') })
        );
      }
    }

    const doc = new Document({
      sections: [{ children }]
    });

    const buffer = await Packer.toBuffer(doc);
    await fs.writeFile(outputPath, buffer);

    return outputPath;
  }

  // Generate TXT
  async generateTXT(data) {
    const { video, transcript, summary } = data;
    const outputPath = path.join(config.outputDir, `${video._id}.txt`);

    let content = '';

    // Header
    content += '='.repeat(60) + '\n';
    content += 'VidText AI - Video Analysis Report\n';
    content += '='.repeat(60) + '\n\n';

    // Video Info
    content += 'VIDEO INFORMATION\n';
    content += '-'.repeat(60) + '\n';
    content += `Filename: ${video.originalName}\n`;
    content += `Duration: ${this.formatDuration(video.duration)}\n`;
    content += `Upload Date: ${new Date(video.uploadDate).toLocaleString()}\n\n`;

    // Transcript
    content += 'TRANSCRIPT\n';
    content += '-'.repeat(60) + '\n';
    content += transcript.rawTranscript + '\n\n';

    // Speaker-wise conversation
    if (transcript.speakerWiseConversation && transcript.speakerWiseConversation.length > 0) {
      content += 'SPEAKER-WISE CONVERSATION\n';
      content += '-'.repeat(60) + '\n';
      transcript.speakerWiseConversation.forEach(item => {
        content += `${item.speaker}: ${item.text}`;
        if (item.emotion) {
          content += ` [${item.emotion}]`;
        }
        content += '\n\n';
      });
    }

    // Summary
    if (summary) {
      content += 'SUMMARY\n';
      content += '-'.repeat(60) + '\n';
      content += `Short Summary:\n${summary.shortSummary}\n\n`;
      content += `Detailed Summary:\n${summary.detailedSummary}\n\n`;

      if (summary.bulletPoints && summary.bulletPoints.length > 0) {
        content += 'Key Points:\n';
        summary.bulletPoints.forEach(point => {
          content += `• ${point}\n`;
        });
        content += '\n';
      }

      if (summary.keywords && summary.keywords.length > 0) {
        content += `Keywords: ${summary.keywords.join(', ')}\n`;
      }
    }

    await fs.writeFile(outputPath, content, 'utf-8');
    return outputPath;
  }

  // Format duration helper
  formatDuration(seconds) {
    if (!seconds) return 'N/A';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  }
}

module.exports = new FileService();
