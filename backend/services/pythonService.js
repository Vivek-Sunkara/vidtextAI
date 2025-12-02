const { spawn } = require('child_process');
const path = require('path');
const config = require('../config/config');

class PythonService {
  // Process video (transcription + diarization + emotion)
  async processVideo(videoPath, videoId, noiseReduction = false, emotionDetection = true) {
    return new Promise((resolve, reject) => {
      const scriptPath = path.join(__dirname, '../python/main_processor.py');
      
      const args = [
        scriptPath,
        videoPath,
        videoId,
        noiseReduction.toString(),
        emotionDetection.toString()
      ];

      const pythonProcess = spawn(config.pythonPath, args);
      let dataString = '';
      let errorString = '';

      pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorString += data.toString();
        console.error('Python stderr:', data.toString());
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Python process exited with code ${code}: ${errorString}`));
          return;
        }

        try {
          const result = JSON.parse(dataString);
          resolve(result);
        } catch (error) {
          reject(new Error(`Failed to parse Python output: ${error.message}`));
        }
      });

      pythonProcess.on('error', (error) => {
        reject(new Error(`Failed to start Python process: ${error.message}`));
      });
    });
  }

  // Generate summary
  async generateSummary(transcript) {
    return new Promise((resolve, reject) => {
      const scriptPath = path.join(__dirname, '../python/summarizer.py');
      
      const pythonProcess = spawn(config.pythonPath, [scriptPath]);
      let dataString = '';
      let errorString = '';

      // Send transcript to Python script via stdin
      pythonProcess.stdin.write(transcript);
      pythonProcess.stdin.end();

      pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorString += data.toString();
        console.error('Python stderr:', data.toString());
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Python process exited with code ${code}: ${errorString}`));
          return;
        }

        try {
          const result = JSON.parse(dataString);
          resolve(result);
        } catch (error) {
          reject(new Error(`Failed to parse Python output: ${error.message}`));
        }
      });

      pythonProcess.on('error', (error) => {
        reject(new Error(`Failed to start Python process: ${error.message}`));
      });
    });
  }
}

module.exports = new PythonService();
