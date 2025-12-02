#!/usr/bin/env python3
"""
Speaker Diarization using Pyannote
Identifies and separates different speakers in audio
"""

from pyannote.audio import Pipeline
import torch
import warnings
warnings.filterwarnings('ignore')

# Global pipeline instance
_pipeline = None


def load_diarization_pipeline():
    """
    Load Pyannote speaker diarization pipeline
    
    Returns:
        Pyannote pipeline or None if unavailable
    """
    global _pipeline
    
    if _pipeline is None:
        try:
            print("Loading speaker diarization pipeline...")
            # Try to load pretrained pipeline
            _pipeline = Pipeline.from_pretrained(
                "pyannote/speaker-diarization-3.1",
                use_auth_token=None  # May require HuggingFace token
            )
            
            # Use GPU if available
            if torch.cuda.is_available():
                _pipeline.to(torch.device("cuda"))
            print("Diarization pipeline loaded successfully!")
        except Exception as e:
            print(f"Could not load diarization pipeline: {str(e)}")
            print("Continuing without speaker diarization...")
            # Fallback to older version
            try:
                _pipeline = Pipeline.from_pretrained("pyannote/speaker-diarization")
                if torch.cuda.is_available():
                    _pipeline.to(torch.device("cuda"))
                print("Loaded older diarization pipeline")
            except Exception:
                # Use simple fallback speaker assignment
                print("Speaker diarization unavailable - all speakers will be labeled as 'Speaker 0'")
                _pipeline = None
    
    return _pipeline


def perform_diarization(audio_path, min_speakers=1, max_speakers=10):
    """
    Perform speaker diarization on audio
    
    Args:
        audio_path: Path to audio file
        min_speakers: Minimum number of speakers
        max_speakers: Maximum number of speakers
    
    Returns:
        list: Speaker segments with labels and timestamps
    """
    try:
        pipeline = load_diarization_pipeline()
        
        if pipeline is None:
            # Fallback: create simple speaker segments
            print("Using fallback speaker assignment...")
            return create_fallback_speakers(audio_path)
        
        # Run diarization
        print("Running diarization...")
        diarization = pipeline(audio_path, min_speakers=min_speakers, max_speakers=max_speakers)
        
        # Convert to list of segments
        segments = []
        for turn, _, speaker in diarization.itertracks(yield_label=True):
            segments.append({
                'speaker': f'Speaker {speaker}',
                'start': turn.start,
                'end': turn.end,
                'duration': turn.end - turn.start
            })
        
        # Sort by start time
        segments.sort(key=lambda x: x['start'])
        
        # Normalize speaker labels
        segments = normalize_speaker_labels(segments)
        
        return segments
        
    except Exception as e:
        # Fallback to simple speaker assignment
        print(f"Diarization warning: {str(e)}, using fallback")
        return create_fallback_speakers(audio_path)


def normalize_speaker_labels(segments):
    """
    Normalize speaker labels to Speaker A, B, C, etc.
    
    Args:
        segments: List of speaker segments
    
    Returns:
        list: Segments with normalized labels
    """
    speaker_map = {}
    speaker_counter = 0
    
    for segment in segments:
        original_speaker = segment['speaker']
        if original_speaker not in speaker_map:
            speaker_label = chr(65 + speaker_counter)  # A, B, C, ...
            speaker_map[original_speaker] = f'Speaker {speaker_label}'
            speaker_counter += 1
        
        segment['speaker'] = speaker_map[original_speaker]
    
    return segments


def create_fallback_speakers(audio_path, segment_duration=5.0):
    """
    Create fallback speaker segments when diarization fails
    Assigns single speaker to entire audio
    
    Args:
        audio_path: Path to audio file
        segment_duration: Duration of each segment
    
    Returns:
        list: Fallback speaker segments
    """
    import librosa
    
    try:
        # Get audio duration
        duration = librosa.get_duration(path=audio_path)
        
        # Create segments for single speaker
        segments = []
        current_time = 0.0
        
        while current_time < duration:
            end_time = min(current_time + segment_duration, duration)
            segments.append({
                'speaker': 'Speaker A',
                'start': current_time,
                'end': end_time,
                'duration': end_time - current_time
            })
            current_time = end_time
        
        return segments
        
    except Exception:
        # Ultimate fallback
        return [{
            'speaker': 'Speaker A',
            'start': 0.0,
            'end': 60.0,
            'duration': 60.0
        }]


def get_speaker_count(segments):
    """Get number of unique speakers"""
    speakers = set(seg['speaker'] for seg in segments)
    return len(speakers)


if __name__ == '__main__':
    import sys
    import json
    
    if len(sys.argv) < 2:
        print("Usage: python diarization.py <audio_file>")
        sys.exit(1)
    
    audio_file = sys.argv[1]
    segments = perform_diarization(audio_file)
    
    print(json.dumps(segments, indent=2))
