require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI,
  uploadDir: process.env.UPLOAD_DIR || './uploads',
  outputDir: process.env.OUTPUT_DIR || './outputs',
  pythonPath: process.env.PYTHON_PATH || 'python',
  maxFileSize: 500 * 1024 * 1024, // 500MB
  allowedFormats: ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.flv']
};
