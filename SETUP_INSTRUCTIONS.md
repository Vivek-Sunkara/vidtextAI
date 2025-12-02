# VidText AI

A complete MERN stack application for video-to-text conversion with speaker diarization and AI-powered summarization.

## Features

- **Perfect Transcription**: Word-to-word accurate transcripts using OpenAI Whisper
- **Speaker Diarization**: Automatic speaker identification using Pyannote
- **Emotion Detection**: Detect emotions in speech segments
- **Smart Summarization**: AI-powered summaries using BART/PEGASUS
- **Visual Analytics**: Charts showing speaker statistics and emotion distribution
- **Multiple Export Formats**: PDF, DOCX, TXT, and JSON

## Tech Stack

### Backend
- Node.js + Express.js
- MongoDB (Database)
- Python (AI Processing Engine)

### Frontend
- React.js
- Chart.js for analytics
- Axios for API calls

### AI Models (Local)
- Whisper (Speech-to-Text)
- Pyannote (Speaker Diarization)
- BART/PEGASUS (Summarization)
- Wav2Vec2 (Emotion Detection)

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- Python (v3.8+)
- MongoDB
- FFmpeg (for audio extraction)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install Node.js dependencies:
```bash
npm install
```

3. Install Python dependencies:
```bash
cd python
pip install -r requirements.txt
cd ..
```

4. Create `.env` file from example:
```bash
copy .env.example .env
```

5. Edit `.env` and add your MongoDB connection string:
```
MONGODB_URI=your_mongodb_connection_string_here
```

6. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
copy .env.example .env
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

1. **Upload Video**: Go to the Video to Text page and upload your video file
2. **Process**: Click "Process Video" to start transcription and analysis
3. **View Results**: See transcripts, speaker conversations, and analytics
4. **Summarize**: Navigate to Summarization page to generate summaries
5. **Download**: Export results in PDF, DOCX, TXT, or JSON format

## API Endpoints

### Video Processing
- `POST /api/video/upload` - Upload video file
- `POST /api/video/process/:videoId` - Process video
- `POST /api/video/summary/:videoId` - Generate summary
- `GET /api/video/:videoId` - Get video details
- `GET /api/video/:videoId/transcript` - Get transcript
- `GET /api/video/:videoId/summary` - Get summary
- `GET /api/video/:videoId/analysis` - Get analysis

### Downloads
- `GET /api/download/pdf/:videoId` - Download PDF
- `GET /api/download/docx/:videoId` - Download DOCX
- `GET /api/download/txt/:videoId` - Download TXT
- `GET /api/download/json/:videoId` - Download JSON

## Project Structure

```
vidtext-ai/
├── backend/
│   ├── config/           # Configuration files
│   ├── controllers/      # Route controllers
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   ├── python/          # Python AI scripts
│   │   ├── whisper_processor.py
│   │   ├── diarization.py
│   │   ├── emotion.py
│   │   ├── summarizer.py
│   │   └── ...
│   └── server.js        # Entry point
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/  # React components
│       ├── pages/       # Page components
│       ├── services/    # API services
│       └── styles/      # CSS files
└── README.md
```

## Models Download

On first run, the Python scripts will automatically download required AI models:
- Whisper (base model ~140MB)
- Pyannote speaker diarization
- BART/PEGASUS for summarization
- Wav2Vec2 for emotion detection

## Performance Notes

- Video processing time depends on video length and system specs
- GPU acceleration is automatically used if CUDA is available
- First run will be slower due to model downloads
- Subsequent runs will be faster with cached models

## License

All rights reserved.
