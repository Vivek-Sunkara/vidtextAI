#!/usr/bin/env python3
"""
Emotion Detection from Speech
Detects emotions in speaker segments
"""

import torch
import numpy as np
import warnings
warnings.filterwarnings('ignore')

# Try to import emotion recognition model
try:
    from transformers import pipeline
    _emotion_classifier = None
except ImportError:
    _emotion_classifier = None


def load_emotion_classifier():
    """
    Load emotion classification model
    
    Returns:
        Emotion classifier pipeline
    """
    global _emotion_classifier
    
    if _emotion_classifier is None:
        try:
            # Use speech emotion recognition model
            _emotion_classifier = pipeline(
                "audio-classification",
                model="ehcalabres/wav2vec2-lg-xlsr-en-speech-emotion-recognition",
                device=0 if torch.cuda.is_available() else -1
            )
        except Exception as e:
            print(f"Warning: Could not load emotion model: {e}")
            _emotion_classifier = None
    
    return _emotion_classifier


def detect_emotions(audio_path, speaker_conversation):
    """
    Detect emotions in speaker segments
    
    Args:
        audio_path: Path to audio file
        speaker_conversation: List of speaker segments with text
    
    Returns:
        list: Speaker segments with emotion labels
    """
    try:
        classifier = load_emotion_classifier()
        
        if classifier is None:
            # Fallback: assign neutral emotion
            for segment in speaker_conversation:
                segment['emotion'] = 'neutral'
            return speaker_conversation
        
        import librosa
        import soundfile as sf
        
        # Load full audio
        audio, sr = librosa.load(audio_path, sr=16000, mono=True)
        
        # Process each segment
        for segment in speaker_conversation:
            try:
                start_sample = int(segment['start'] * sr)
                end_sample = int(segment['end'] * sr)
                
                # Extract segment audio
                segment_audio = audio[start_sample:end_sample]
                
                if len(segment_audio) > 0:
                    # Classify emotion
                    emotion = classify_segment_emotion(classifier, segment_audio, sr)
                    segment['emotion'] = emotion
                else:
                    segment['emotion'] = 'neutral'
                    
            except Exception as e:
                segment['emotion'] = 'neutral'
        
        return speaker_conversation
        
    except Exception as e:
        # Fallback to neutral
        for segment in speaker_conversation:
            segment['emotion'] = 'neutral'
        return speaker_conversation


def classify_segment_emotion(classifier, audio_segment, sample_rate):
    """
    Classify emotion for a single audio segment
    
    Args:
        classifier: Emotion classifier
        audio_segment: Audio data
        sample_rate: Sample rate
    
    Returns:
        str: Emotion label
    """
    try:
        # Save temporary audio
        import tempfile
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
            import soundfile as sf
            sf.write(tmp.name, audio_segment, sample_rate)
            
            # Classify
            result = classifier(tmp.name, top_k=1)
            
            # Clean up
            import os
            os.unlink(tmp.name)
            
            if result and len(result) > 0:
                emotion = result[0]['label'].lower()
                return map_emotion_label(emotion)
            
    except Exception:
        pass
    
    return 'neutral'


def map_emotion_label(label):
    """
    Map emotion labels to standard categories
    
    Args:
        label: Original emotion label
    
    Returns:
        str: Standardized emotion
    """
    emotion_map = {
        'angry': 'angry',
        'anger': 'angry',
        'disgust': 'angry',
        'happy': 'happy',
        'happiness': 'happy',
        'joy': 'happy',
        'sad': 'sad',
        'sadness': 'sad',
        'neutral': 'neutral',
        'calm': 'neutral',
        'surprised': 'surprised',
        'surprise': 'surprised',
        'fear': 'fearful',
        'fearful': 'fearful'
    }
    
    label_lower = label.lower()
    for key, value in emotion_map.items():
        if key in label_lower:
            return value
    
    return 'neutral'


def simple_emotion_detection(text):
    """
    Simple rule-based emotion detection from text
    Fallback when audio-based detection fails
    
    Args:
        text: Text to analyze
    
    Returns:
        str: Detected emotion
    """
    text_lower = text.lower()
    
    # Simple keyword-based detection
    if any(word in text_lower for word in ['!', 'great', 'awesome', 'happy', 'wonderful', 'excellent']):
        return 'happy'
    elif any(word in text_lower for word in ['sad', 'sorry', 'unfortunately', 'tragic']):
        return 'sad'
    elif any(word in text_lower for word in ['angry', 'furious', 'mad', 'hate']):
        return 'angry'
    elif any(word in text_lower for word in ['wow', 'amazing', 'surprised', 'unexpected']):
        return 'surprised'
    elif any(word in text_lower for word in ['scared', 'afraid', 'fear', 'worried']):
        return 'fearful'
    else:
        return 'neutral'


if __name__ == '__main__':
    import sys
    import json
    
    if len(sys.argv) < 3:
        print("Usage: python emotion.py <audio_file> <segments_json>")
        sys.exit(1)
    
    audio_file = sys.argv[1]
    segments_json = sys.argv[2]
    
    with open(segments_json, 'r') as f:
        segments = json.load(f)
    
    result = detect_emotions(audio_file, segments)
    print(json.dumps(result, indent=2))
