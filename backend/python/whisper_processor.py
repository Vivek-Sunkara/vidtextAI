#!/usr/bin/env python3
"""
Whisper-based Speech-to-Text Processor
Uses faster-whisper for efficient CPU transcription
"""

from faster_whisper import WhisperModel
import warnings
warnings.filterwarnings('ignore')

# Global model instance (loaded once)
_model = None

def load_whisper_model(model_size='tiny'):
    """
    Load Whisper model using faster-whisper
    
    Args:
        model_size: Model size (tiny, base, small, medium, large-v2)
    
    Returns:
        Loaded Whisper model
    """
    global _model
    
    if _model is None:
        print(f"Loading faster-whisper {model_size} model...")
        # Use CPU with int8 quantization for speed
        _model = WhisperModel(model_size, device="cpu", compute_type="int8")
        print("Model loaded successfully!")
    
    return _model


def transcribe_audio(audio_path, model_size='tiny', language=None):
    """
    Transcribe audio file using faster-whisper
    
    Args:
        audio_path: Path to audio file
        model_size: Whisper model size
        language: Language code (None for auto-detect)
    
    Returns:
        dict: Transcription results with text and segments
    """
    try:
        model = load_whisper_model(model_size)
        
        print(f"Transcribing audio: {audio_path}")
        
        # Transcribe with faster-whisper
        segments, info = model.transcribe(
            audio_path,
            language=language,
            task='transcribe',
            beam_size=5,
            word_timestamps=True,
            vad_filter=True  # Voice Activity Detection for better accuracy
        )
        
        print(f"Detected language: {info.language} with probability {info.language_probability:.2f}")
        
        # Process segments
        processed_segments = []
        full_text = ""
        
        for segment in segments:
            segment_dict = {
                'start': segment.start,
                'end': segment.end,
                'text': segment.text.strip(),
                'words': []
            }
            
            # Add word-level timestamps if available
            if segment.words:
                for word in segment.words:
                    segment_dict['words'].append({
                        'word': word.word.strip(),
                        'start': word.start,
                        'end': word.end,
                        'probability': word.probability
                    })
            
            processed_segments.append(segment_dict)
            full_text += segment.text + " "
        
        # Calculate duration
        duration = processed_segments[-1]['end'] if processed_segments else 0
        
        return {
            'text': full_text.strip(),
            'segments': processed_segments,
            'duration': duration,
            'language': info.language
        }
        
    except Exception as e:
        raise Exception(f"Transcription failed: {str(e)}")
