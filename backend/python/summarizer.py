#!/usr/bin/env python3
"""
Text Summarization using Transformers
Uses BART or PEGASUS for high-quality summarization
"""

import sys
import json
import warnings
warnings.filterwarnings('ignore')

from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
import torch

# Global model instance
_summarizer = None
_tokenizer = None


def load_summarization_model(model_name='facebook/bart-large-cnn'):
    """
    Load summarization model
    
    Args:
        model_name: Name of the model to use
    
    Returns:
        tuple: (summarizer pipeline, tokenizer)
    """
    global _summarizer, _tokenizer
    
    if _summarizer is None:
        try:
            device = 0 if torch.cuda.is_available() else -1
            
            # Try BART first
            _summarizer = pipeline(
                "summarization",
                model=model_name,
                device=device
            )
            _tokenizer = AutoTokenizer.from_pretrained(model_name)
            
        except Exception as e:
            print(f"Warning: Could not load {model_name}, trying alternative")
            try:
                # Try smaller model
                model_name = 'sshleifer/distilbart-cnn-12-6'
                _summarizer = pipeline(
                    "summarization",
                    model=model_name,
                    device=device
                )
                _tokenizer = AutoTokenizer.from_pretrained(model_name)
            except Exception:
                _summarizer = None
                _tokenizer = None
    
    return _summarizer, _tokenizer


def generate_summary(transcript_text):
    """
    Generate comprehensive summary from transcript
    
    Args:
        transcript_text: Full transcript text
    
    Returns:
        dict: Summary results with short, detailed, bullets, and keywords
    """
    try:
        summarizer, tokenizer = load_summarization_model()
        
        if summarizer is None:
            # Fallback to simple summarization
            return generate_simple_summary(transcript_text)
        
        # Chunk text if too long
        max_length = 1024
        chunks = chunk_text(transcript_text, tokenizer, max_length)
        
        # Generate short summary
        short_summary = generate_short_summary(chunks, summarizer)
        
        # Generate detailed summary
        detailed_summary = generate_detailed_summary(chunks, summarizer)
        
        # Generate bullet points
        bullet_points = generate_bullet_points(chunks, summarizer)
        
        # Extract keywords
        keywords = extract_keywords(transcript_text)
        
        # Extract main topics
        main_topics = extract_main_topics(transcript_text)
        
        return {
            'shortSummary': short_summary,
            'detailedSummary': detailed_summary,
            'bulletPoints': bullet_points,
            'keywords': keywords,
            'mainTopics': main_topics
        }
        
    except Exception as e:
        print(f"Summarization error: {e}")
        return generate_simple_summary(transcript_text)


def chunk_text(text, tokenizer, max_length=1024):
    """
    Split text into manageable chunks
    
    Args:
        text: Input text
        tokenizer: Tokenizer instance
        max_length: Maximum tokens per chunk
    
    Returns:
        list: Text chunks
    """
    # Split by sentences
    sentences = text.replace('! ', '!|').replace('? ', '?|').replace('. ', '.|').split('|')
    
    chunks = []
    current_chunk = ""
    
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        
        test_chunk = current_chunk + " " + sentence if current_chunk else sentence
        
        # Check token count
        tokens = tokenizer.encode(test_chunk, truncation=False)
        
        if len(tokens) < max_length:
            current_chunk = test_chunk
        else:
            if current_chunk:
                chunks.append(current_chunk)
            current_chunk = sentence
    
    if current_chunk:
        chunks.append(current_chunk)
    
    return chunks if chunks else [text[:1000]]


def generate_short_summary(chunks, summarizer):
    """Generate concise short summary"""
    try:
        # Combine all chunks for overall summary
        combined = " ".join(chunks[:3])  # Use first 3 chunks
        
        result = summarizer(
            combined,
            max_length=60,
            min_length=20,
            do_sample=False,
            truncation=True
        )
        
        return result[0]['summary_text']
    except Exception:
        return chunks[0][:200] + "..." if chunks else "No summary available"


def generate_detailed_summary(chunks, summarizer):
    """Generate detailed paragraph summary"""
    try:
        summaries = []
        
        for chunk in chunks[:5]:  # Summarize first 5 chunks
            result = summarizer(
                chunk,
                max_length=150,
                min_length=50,
                do_sample=False,
                truncation=True
            )
            summaries.append(result[0]['summary_text'])
        
        return " ".join(summaries)
    except Exception:
        return " ".join(chunks[:2]) if len(chunks) >= 2 else chunks[0] if chunks else "No summary available"


def generate_bullet_points(chunks, summarizer):
    """Generate bullet point summary"""
    try:
        bullet_points = []
        
        for chunk in chunks[:5]:
            result = summarizer(
                chunk,
                max_length=50,
                min_length=15,
                do_sample=False,
                truncation=True
            )
            bullet_points.append(result[0]['summary_text'])
        
        return bullet_points
    except Exception:
        # Fallback: split by sentences
        sentences = chunks[0].split('.')[:5] if chunks else []
        return [s.strip() for s in sentences if s.strip()]


def extract_keywords(text, top_n=10):
    """
    Extract important keywords from text
    
    Args:
        text: Input text
        top_n: Number of keywords to extract
    
    Returns:
        list: Top keywords
    """
    try:
        from collections import Counter
        import re
        
        # Simple keyword extraction
        # Remove common words
        common_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
                       'of', 'with', 'is', 'was', 'are', 'were', 'be', 'been', 'have', 'has',
                       'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may',
                       'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
                       'she', 'it', 'we', 'they', 'what', 'which', 'who', 'when', 'where',
                       'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most',
                       'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
                       'so', 'than', 'too', 'very', 'just'}
        
        # Extract words
        words = re.findall(r'\b[a-z]{3,}\b', text.lower())
        
        # Filter and count
        filtered_words = [w for w in words if w not in common_words]
        word_freq = Counter(filtered_words)
        
        # Get top keywords
        keywords = [word for word, count in word_freq.most_common(top_n)]
        
        return keywords
        
    except Exception:
        return ['summary', 'transcript', 'video', 'speech', 'content']


def extract_main_topics(text):
    """
    Extract main topics from text
    
    Args:
        text: Input text
    
    Returns:
        list: Main topics
    """
    keywords = extract_keywords(text, top_n=5)
    return keywords[:3]  # Return top 3 as main topics


def generate_simple_summary(text):
    """
    Fallback simple summary generation
    
    Args:
        text: Input text
    
    Returns:
        dict: Simple summary
    """
    sentences = text.split('.')
    sentences = [s.strip() for s in sentences if s.strip()]
    
    # Short summary: first sentence
    short_summary = sentences[0] if sentences else "No summary available"
    
    # Detailed summary: first 3 sentences
    detailed_summary = '. '.join(sentences[:3]) + '.' if len(sentences) >= 3 else text[:500]
    
    # Bullet points: sentences 4-8
    bullet_points = sentences[3:8] if len(sentences) > 3 else sentences[:5]
    
    # Keywords
    keywords = extract_keywords(text)
    
    # Topics
    main_topics = keywords[:3]
    
    return {
        'shortSummary': short_summary,
        'detailedSummary': detailed_summary,
        'bulletPoints': bullet_points,
        'keywords': keywords,
        'mainTopics': main_topics
    }


if __name__ == '__main__':
    # Read from stdin
    transcript = sys.stdin.read()
    
    if not transcript.strip():
        print(json.dumps({'error': 'No transcript provided'}))
        sys.exit(1)
    
    try:
        result = generate_summary(transcript)
        print(json.dumps(result))
        sys.exit(0)
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)
