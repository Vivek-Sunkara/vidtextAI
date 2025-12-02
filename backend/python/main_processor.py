#!/usr/bin/env python3
"""
Main Video Processing Script
Handles transcription, speaker diarization, and emotion detection
"""

import sys
import json
import os
from pathlib import Path

# Import processing modules
from whisper_processor import transcribe_audio
from diarization import perform_diarization
from emotion import detect_emotions
from merge_timestamps import merge_transcript_with_speakers
from noise_reduction import reduce_noise

def process_video(video_path, video_id, noise_reduction_enabled=False, emotion_detection_enabled=True):
    """
    Process video file and return complete analysis
    
    Args:
        video_path: Path to video file
        video_id: Video ID for tracking
        noise_reduction_enabled: Whether to apply noise reduction
        emotion_detection_enabled: Whether to detect emotions
    
    Returns:
        dict: Complete processing results
    """
    try:
        print(f"Starting video processing for {video_id}")
        
        # Extract audio from video
        print("Extracting audio from video...")
        audio_path = extract_audio(video_path)
        
        # Optional: Apply noise reduction
        if noise_reduction_enabled:
            print("Applying noise reduction...")
            audio_path = reduce_noise(audio_path)
        
        # Step 1: Transcribe audio using Whisper
        print("Transcribing audio...")
        transcript_data = transcribe_audio(audio_path)
        
        # Step 2: Perform speaker diarization using Pyannote
        print("Performing speaker diarization...")
        speaker_segments = perform_diarization(audio_path)
        
        # Step 3: Merge transcript with speaker labels
        print("Merging transcript with speakers...")
        speaker_conversation = merge_transcript_with_speakers(
            transcript_data['segments'],
            speaker_segments
        )
        
        # Step 4: Optional emotion detection
        if emotion_detection_enabled:
            print("Detecting emotions...")
            speaker_conversation = detect_emotions(audio_path, speaker_conversation)
        
        # Step 5: Calculate statistics
        print("Calculating statistics...")
        stats = calculate_statistics(transcript_data, speaker_conversation)
        
        # Prepare output
        result = {
            'rawTranscript': transcript_data['text'],
            'timeAlignedTranscript': transcript_data['segments'],
            'speakerWiseConversation': speaker_conversation,
            'speakerCount': stats['speaker_count'],
            'totalDuration': transcript_data['duration'],
            'wordCount': stats['word_count'],
            'sentenceCount': stats['sentence_count'],
            'speakerStats': stats['speaker_stats'],
            'emotionDistribution': stats['emotion_distribution'],
            'timeDistribution': stats['time_distribution'],
            'conversationFlow': stats['conversation_flow']
        }
        
        # Clean up temporary files
        cleanup_temp_files(audio_path)
        
        print("Processing completed successfully!")
        return result
        
    except Exception as e:
        import traceback
        error_msg = f"Video processing failed: {str(e)}\n{traceback.format_exc()}"
        print(error_msg, file=sys.stderr)
        raise Exception(error_msg)


def extract_audio(video_path):
    """Extract audio from video file"""
    import subprocess
    
    audio_path = video_path.rsplit('.', 1)[0] + '_audio.wav'
    
    try:
        # Use ffmpeg to extract audio
        cmd = [
            'ffmpeg', '-i', video_path,
            '-vn',  # No video
            '-acodec', 'pcm_s16le',  # PCM 16-bit
            '-ar', '16000',  # 16kHz sample rate
            '-ac', '1',  # Mono
            '-y',  # Overwrite
            audio_path
        ]
        
        subprocess.run(cmd, check=True, capture_output=True)
        return audio_path
        
    except subprocess.CalledProcessError as e:
        # Fallback: use librosa
        import librosa
        import soundfile as sf
        
        audio, sr = librosa.load(video_path, sr=16000, mono=True)
        sf.write(audio_path, audio, sr)
        return audio_path


def calculate_statistics(transcript_data, speaker_conversation):
    """Calculate comprehensive statistics"""
    
    # Count speakers
    speakers = set(item['speaker'] for item in speaker_conversation)
    speaker_count = len(speakers)
    
    # Word and sentence count
    word_count = len(transcript_data['text'].split())
    sentence_count = transcript_data['text'].count('.') + transcript_data['text'].count('!') + transcript_data['text'].count('?')
    
    # Speaker statistics
    speaker_stats = {}
    for speaker in speakers:
        speaker_items = [item for item in speaker_conversation if item['speaker'] == speaker]
        speaking_time = sum(item['end'] - item['start'] for item in speaker_items)
        words = sum(len(item['text'].split()) for item in speaker_items)
        sentences = sum(item['text'].count('.') + item['text'].count('!') + item['text'].count('?') for item in speaker_items)
        
        speaker_stats[speaker] = {
            'speaker': speaker,
            'speakingTime': speaking_time,
            'wordCount': words,
            'sentenceCount': sentences,
            'percentage': 0  # Will be calculated after
        }
    
    # Calculate percentages
    total_speaking_time = sum(stat['speakingTime'] for stat in speaker_stats.values())
    if total_speaking_time > 0:
        for speaker in speaker_stats:
            speaker_stats[speaker]['percentage'] = (speaker_stats[speaker]['speakingTime'] / total_speaking_time) * 100
    
    # Emotion distribution
    emotion_distribution = {
        'happy': 0,
        'sad': 0,
        'angry': 0,
        'neutral': 0,
        'surprised': 0,
        'fearful': 0
    }
    
    for item in speaker_conversation:
        emotion = item.get('emotion')
        if emotion and isinstance(emotion, str):
            emotion = emotion.lower()
            if emotion in emotion_distribution:
                emotion_distribution[emotion] += 1
        else:
            emotion_distribution['neutral'] += 1
    
    # Time distribution
    total_duration = transcript_data['duration']
    speech_time = sum(item['end'] - item['start'] for item in speaker_conversation)
    silence_time = total_duration - speech_time
    
    time_distribution = {
        'speech': speech_time,
        'silence': max(0, silence_time)
    }
    
    # Conversation flow
    conversation_flow = [
        {
            'timestamp': item['start'],
            'speaker': item['speaker'],
            'duration': item['end'] - item['start']
        }
        for item in speaker_conversation[:50]  # Limit to first 50 for performance
    ]
    
    return {
        'speaker_count': speaker_count,
        'word_count': word_count,
        'sentence_count': sentence_count,
        'speaker_stats': list(speaker_stats.values()),
        'emotion_distribution': emotion_distribution,
        'time_distribution': time_distribution,
        'conversation_flow': conversation_flow
    }


def cleanup_temp_files(audio_path):
    """Remove temporary audio files"""
    try:
        if os.path.exists(audio_path):
            os.remove(audio_path)
    except Exception:
        pass


if __name__ == '__main__':
    # Redirect all print statements to stderr so only JSON goes to stdout
    import sys
    original_stdout = sys.stdout
    sys.stdout = sys.stderr
    
    if len(sys.argv) < 3:
        print(json.dumps({'error': 'Missing required arguments'}), file=original_stdout)
        sys.exit(1)
    
    video_path = sys.argv[1]
    video_id = sys.argv[2]
    noise_reduction = sys.argv[3].lower() == 'true' if len(sys.argv) > 3 else False
    emotion_detection = sys.argv[4].lower() == 'true' if len(sys.argv) > 4 else True
    
    try:
        result = process_video(video_path, video_id, noise_reduction, emotion_detection)
        # Restore stdout and print JSON result
        sys.stdout = original_stdout
        print(json.dumps(result))
        sys.exit(0)
    except Exception as e:
        # Restore stdout for error output
        sys.stdout = original_stdout
        print(json.dumps({'error': str(e)}))
        sys.exit(1)
