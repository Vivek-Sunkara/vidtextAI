# VidText AI - Quick Start Guide

## Installation (Windows)

### 1. Install Prerequisites
- Node.js v16+ (https://nodejs.org)
- Python 3.8+ (https://www.python.org)
- MongoDB (https://www.mongodb.com/try/download/community)
- FFmpeg (https://ffmpeg.org/download.html)

### 2. Install Node.js Dependencies

Open Command Prompt in project root:

```cmd
cd backend
npm install
cd ..\frontend
npm install
cd ..
```

### 3. Install Python Dependencies

```cmd
cd backend\python
pip install -r requirements.txt
cd ..\..
```

### 4. Configure MongoDB

1. Copy `.env.example` to `.env` in backend folder:
```cmd
cd backend
copy .env.example .env
```

2. Edit `backend\.env` with your text editor
3. Replace `your_mongodb_connection_string_here` with your actual MongoDB URI

Example:
```
MONGODB_URI=mongodb://localhost:27017/vidtext-ai
```

Or for MongoDB Atlas:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vidtext-ai
```

### 5. Start the Application

Open TWO Command Prompt windows:

**Window 1 - Backend:**
```cmd
cd backend
npm start
```

**Window 2 - Frontend:**
```cmd
cd frontend
npm start
```

### 6. Access the Application

Open your browser and go to: `http://localhost:3000`

## That's It!

Your only task was to paste your MongoDB URL in `backend\.env` file.

Everything else is ready to use!

## Features Ready to Use

1. ✅ Upload videos (MP4, AVI, MOV, MKV, WebM)
2. ✅ Automatic transcription with Whisper AI
3. ✅ Speaker identification and separation
4. ✅ Emotion detection in speech
5. ✅ AI-powered summarization
6. ✅ Visual analytics dashboard
7. ✅ Download as PDF, DOCX, TXT, or JSON

## Troubleshooting

### If backend fails to start:
- Check if MongoDB is running
- Verify MongoDB URI in `.env` file

### If Python models fail to load:
- Ensure Python and pip are installed correctly
- Run: `pip install --upgrade transformers torch`

### If FFmpeg is not found:
- Install FFmpeg and add to system PATH
- Or the system will use librosa as fallback

## Need Help?

Check `SETUP_INSTRUCTIONS.md` for detailed documentation.
