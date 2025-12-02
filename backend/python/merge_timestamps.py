#!/usr/bin/env python3
"""
Merge Transcript with Speaker Labels
Combines Whisper transcription with Pyannote speaker diarization
"""

def merge_transcript_with_speakers(transcript_segments, speaker_segments):
    """
    Merge transcript segments with speaker labels
    
    Args:
        transcript_segments: List of transcript segments with timestamps
        speaker_segments: List of speaker segments with timestamps
    
    Returns:
        list: Merged speaker-wise conversation
    """
    conversation = []
    
    for trans_seg in transcript_segments:
        text = trans_seg['text'].strip()
        start = trans_seg['start']
        end = trans_seg['end']
        
        if not text:
            continue
        
        # Find overlapping speaker
        speaker = find_speaker_at_time(speaker_segments, start, end)
        
        conversation.append({
            'speaker': speaker,
            'text': text,
            'start': start,
            'end': end,
            'emotion': None  # Will be filled by emotion detection
        })
    
    return conversation


def find_speaker_at_time(speaker_segments, start_time, end_time):
    """
    Find the speaker who is speaking during the given time range
    
    Args:
        speaker_segments: List of speaker segments
        start_time: Start time of the segment
        end_time: End time of the segment
    
    Returns:
        str: Speaker label
    """
    # Calculate midpoint
    mid_time = (start_time + end_time) / 2
    
    # Find speaker segment that contains the midpoint
    best_overlap = 0
    best_speaker = 'Speaker A'
    
    for seg in speaker_segments:
        # Check if segment overlaps with transcript segment
        overlap_start = max(start_time, seg['start'])
        overlap_end = min(end_time, seg['end'])
        overlap = max(0, overlap_end - overlap_start)
        
        if overlap > best_overlap:
            best_overlap = overlap
            best_speaker = seg['speaker']
    
    return best_speaker


def group_by_speaker(conversation):
    """
    Group consecutive segments by the same speaker
    
    Args:
        conversation: List of conversation segments
    
    Returns:
        list: Grouped conversation segments
    """
    if not conversation:
        return []
    
    grouped = []
    current_speaker = conversation[0]['speaker']
    current_text = conversation[0]['text']
    current_start = conversation[0]['start']
    current_end = conversation[0]['end']
    
    for segment in conversation[1:]:
        if segment['speaker'] == current_speaker:
            # Same speaker, merge
            current_text += ' ' + segment['text']
            current_end = segment['end']
        else:
            # Different speaker, save current and start new
            grouped.append({
                'speaker': current_speaker,
                'text': current_text,
                'start': current_start,
                'end': current_end
            })
            
            current_speaker = segment['speaker']
            current_text = segment['text']
            current_start = segment['start']
            current_end = segment['end']
    
    # Add the last segment
    grouped.append({
        'speaker': current_speaker,
        'text': current_text,
        'start': current_start,
        'end': current_end
    })
    
    return grouped


def format_timestamp(seconds):
    """
    Format seconds into HH:MM:SS format
    
    Args:
        seconds: Time in seconds
    
    Returns:
        str: Formatted timestamp
    """
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    
    if hours > 0:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    else:
        return f"{minutes:02d}:{secs:02d}"


if __name__ == '__main__':
    import sys
    import json
    
    if len(sys.argv) < 3:
        print("Usage: python merge_timestamps.py <transcript_json> <speakers_json>")
        sys.exit(1)
    
    with open(sys.argv[1], 'r') as f:
        transcript = json.load(f)
    
    with open(sys.argv[2], 'r') as f:
        speakers = json.load(f)
    
    conversation = merge_transcript_with_speakers(transcript, speakers)
    print(json.dumps(conversation, indent=2))
