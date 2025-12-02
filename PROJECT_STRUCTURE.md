# VidText AI - Project Structure

## Complete File Structure

```
VidText-AI/
│
├── backend/
│   ├── config/
│   │   ├── config.js                 # App configuration
│   │   └── database.js               # MongoDB connection
│   │
│   ├── controllers/
│   │   ├── videoController.js        # Video processing endpoints
│   │   └── downloadController.js     # Download endpoints
│   │
│   ├── models/
│   │   ├── Video.js                  # Video model
│   │   ├── Transcript.js             # Transcript model
│   │   ├── Summary.js                # Summary model
│   │   └── Analysis.js               # Analysis model
│   │
│   ├── routes/
│   │   ├── videoRoutes.js           # Video API routes
│   │   └── downloadRoutes.js        # Download routes
│   │
│   ├── services/
│   │   ├── pythonService.js         # Python integration
│   │   └── fileService.js           # File generation (PDF/DOCX/TXT)
│   │
│   ├── utils/
│   │   └── uploadMiddleware.js      # File upload handling
│   │
│   ├── python/
│   │   ├── main_processor.py        # Main processing script
│   │   ├── whisper_processor.py     # Speech-to-text
│   │   ├── diarization.py           # Speaker diarization
│   │   ├── emotion.py               # Emotion detection
│   │   ├── summarizer.py            # Text summarization
│   │   ├── merge_timestamps.py      # Merge transcripts with speakers
│   │   ├── noise_reduction.py       # Audio noise reduction
│   │   └── requirements.txt         # Python dependencies
│   │
│   ├── uploads/                     # Uploaded videos (auto-created)
│   ├── outputs/                     # Generated files (auto-created)
│   ├── package.json
│   ├── .env.example
│   └── server.js                    # Entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   │
│   └── src/
│       ├── components/
│       │   ├── Header.js            # Navigation header
│       │   ├── Footer.js            # Footer
│       │   ├── Loader.js            # Loading spinner
│       │   ├── VideoUpload.js       # Video upload component
│       │   └── Analytics.js         # Analytics dashboard
│       │
│       ├── pages/
│       │   ├── Home.js              # Home page
│       │   ├── VideoToText.js       # Video-to-text page
│       │   └── VideoSummarization.js # Summarization page
│       │
│       ├── services/
│       │   └── api.js               # API service
│       │
│       ├── styles/
│       │   ├── index.css
│       │   ├── App.css
│       │   ├── Header.css
│       │   ├── Footer.css
│       │   ├── Loader.css
│       │   ├── VideoUpload.css
│       │   ├── Home.css
│       │   ├── VideoToText.css
│       │   ├── VideoSummarization.css
│       │   └── Analytics.css
│       │
│       ├── App.js                   # Main App component
│       ├── index.js                 # Entry point
│       └── .env.example
│
└── SETUP_INSTRUCTIONS.md            # This file
```

## Key Files and Their Purpose

### Backend

#### Configuration
- `config/config.js` - Application settings (ports, paths, limits)
- `config/database.js` - MongoDB connection setup
- `.env` - Environment variables (MongoDB URI, etc.)

#### Models
- `models/Video.js` - Video metadata and status
- `models/Transcript.js` - Transcription data
- `models/Summary.js` - Summary data
- `models/Analysis.js` - Analytics data

#### Controllers
- `controllers/videoController.js` - Handles upload, process, summary generation
- `controllers/downloadController.js` - Handles file downloads

#### Services
- `services/pythonService.js` - Bridge between Node.js and Python scripts
- `services/fileService.js` - Generates PDF, DOCX, TXT files

#### Python Scripts
- `python/main_processor.py` - Orchestrates all processing steps
- `python/whisper_processor.py` - Transcription using Whisper
- `python/diarization.py` - Speaker identification using Pyannote
- `python/emotion.py` - Emotion detection
- `python/summarizer.py` - Text summarization using BART/PEGASUS
- `python/merge_timestamps.py` - Merges transcript with speaker labels
- `python/noise_reduction.py` - Audio enhancement

### Frontend

#### Components
- `components/Header.js` - Top navigation
- `components/Footer.js` - Bottom footer
- `components/Loader.js` - Loading indicator
- `components/VideoUpload.js` - Video upload widget
- `components/Analytics.js` - Charts and statistics

#### Pages
- `pages/Home.js` - Landing page with features
- `pages/VideoToText.js` - Transcription page
- `pages/VideoSummarization.js` - Summarization page

#### Services
- `services/api.js` - Centralized API calls

## Data Flow

1. **Upload**: User uploads video → `VideoUpload.js` → `POST /api/video/upload`
2. **Process**: 
   - User clicks process → `POST /api/video/process/:id`
   - Backend calls Python → `main_processor.py`
   - Python runs Whisper, Pyannote, Emotion detection
   - Results saved to MongoDB
3. **Display**: Frontend fetches transcript, analysis → Display with charts
4. **Summarize**: 
   - User requests summary → `POST /api/video/summary/:id`
   - Python runs BART/PEGASUS
   - Summary saved and displayed
5. **Download**: User clicks download → `GET /api/download/:format/:id` → File generated and sent

## MongoDB Collections

1. **videos** - Video metadata (filename, status, duration)
2. **transcripts** - Transcription data (raw, time-aligned, speaker-wise)
3. **summaries** - Summary data (short, detailed, bullets, keywords)
4. **analyses** - Analytics (speaker stats, emotions, time distribution)

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=your_mongodb_uri
UPLOAD_DIR=./uploads
OUTPUT_DIR=./outputs
PYTHON_PATH=python
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Installation Steps

1. Install Node.js dependencies in both frontend and backend
2. Install Python dependencies from `backend/python/requirements.txt`
3. Set up MongoDB and add connection string to backend `.env`
4. Start backend: `cd backend && npm start`
5. Start frontend: `cd frontend && npm start`

## First Time Setup Notes

- Python models will auto-download on first use (~500MB-1GB)
- Ensure FFmpeg is installed for audio extraction
- GPU support (CUDA) is optional but recommended for faster processing
