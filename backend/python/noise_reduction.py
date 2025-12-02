#!/usr/bin/env python3
"""
Audio Noise Reduction
Uses Demucs or simple noise reduction techniques
"""

import numpy as np
import soundfile as sf
import warnings
warnings.filterwarnings('ignore')


def reduce_noise(audio_path, method='simple'):
    """
    Apply noise reduction to audio file
    
    Args:
        audio_path: Path to input audio file
        method: Noise reduction method ('simple', 'demucs')
    
    Returns:
        str: Path to noise-reduced audio file
    """
    output_path = audio_path.rsplit('.', 1)[0] + '_clean.wav'
    
    try:
        if method == 'demucs':
            return reduce_noise_demucs(audio_path, output_path)
        else:
            return reduce_noise_simple(audio_path, output_path)
    except Exception as e:
        print(f"Noise reduction warning: {e}")
        # Return original if noise reduction fails
        return audio_path


def reduce_noise_simple(audio_path, output_path):
    """
    Simple spectral gating noise reduction
    
    Args:
        audio_path: Input audio path
        output_path: Output audio path
    
    Returns:
        str: Path to processed audio
    """
    try:
        import librosa
        from scipy import signal
        
        # Load audio
        audio, sr = librosa.load(audio_path, sr=16000, mono=True)
        
        # Apply high-pass filter to remove low-frequency noise
        sos = signal.butter(10, 80, 'hp', fs=sr, output='sos')
        audio_filtered = signal.sosfilt(sos, audio)
        
        # Normalize
        audio_filtered = audio_filtered / np.max(np.abs(audio_filtered))
        
        # Save
        sf.write(output_path, audio_filtered, sr)
        
        return output_path
        
    except Exception as e:
        print(f"Simple noise reduction failed: {e}")
        return audio_path


def reduce_noise_demucs(audio_path, output_path):
    """
    Advanced noise reduction using Demucs
    
    Args:
        audio_path: Input audio path
        output_path: Output audio path
    
    Returns:
        str: Path to processed audio
    """
    try:
        # Try to use Demucs for vocal separation
        import subprocess
        
        cmd = [
            'demucs',
            '--two-stems=vocals',
            '-n', 'htdemucs',
            '--out', '/tmp/demucs_output',
            audio_path
        ]
        
        subprocess.run(cmd, check=True, capture_output=True)
        
        # Find the vocals file
        import os
        import glob
        
        vocals_pattern = '/tmp/demucs_output/htdemucs/*/vocals.wav'
        vocals_files = glob.glob(vocals_pattern)
        
        if vocals_files:
            # Copy vocals to output
            import shutil
            shutil.copy(vocals_files[0], output_path)
            return output_path
        else:
            # Fallback to simple method
            return reduce_noise_simple(audio_path, output_path)
            
    except Exception as e:
        print(f"Demucs noise reduction failed: {e}")
        return reduce_noise_simple(audio_path, output_path)


def normalize_audio(audio_path, target_level=-20.0):
    """
    Normalize audio to target level in dB
    
    Args:
        audio_path: Path to audio file
        target_level: Target loudness level in dB
    
    Returns:
        str: Path to normalized audio
    """
    try:
        import librosa
        
        output_path = audio_path.rsplit('.', 1)[0] + '_normalized.wav'
        
        # Load audio
        audio, sr = librosa.load(audio_path, sr=None, mono=True)
        
        # Calculate current level
        current_level = 20 * np.log10(np.sqrt(np.mean(audio**2)))
        
        # Calculate gain
        gain = 10**((target_level - current_level) / 20)
        
        # Apply gain
        audio_normalized = audio * gain
        
        # Prevent clipping
        audio_normalized = np.clip(audio_normalized, -1.0, 1.0)
        
        # Save
        sf.write(output_path, audio_normalized, sr)
        
        return output_path
        
    except Exception as e:
        print(f"Normalization failed: {e}")
        return audio_path


if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python noise_reduction.py <audio_file> [method]")
        sys.exit(1)
    
    audio_file = sys.argv[1]
    method = sys.argv[2] if len(sys.argv) > 2 else 'simple'
    
    output = reduce_noise(audio_file, method)
    print(f"Processed audio saved to: {output}")
