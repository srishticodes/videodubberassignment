import os
import sys
import subprocess
from pathlib import Path
import shutil

# Common FFmpeg installation paths
FFMPEG_PATHS = [
    # Windows paths
    r"C:\ffmpeg\bin\ffmpeg.exe",
    r"C:\Program Files\ffmpeg\bin\ffmpeg.exe",
    # User-specific path
    r"C:\Users\{}\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-*-full_build\bin\ffmpeg.exe".format(os.getlogin()), # For winget
    # Linux/macOS paths
    "/usr/bin/ffmpeg",
    "/usr/local/bin/ffmpeg",
]

def find_ffmpeg():
    """
    Find the ffmpeg executable path. Tries the direct command first.
    Returns the command/path if found, None otherwise.
    """
    # 1. Try calling 'ffmpeg' directly (works for PATH and winget aliases)
    try:
        result = subprocess.run(["ffmpeg", "-version"], capture_output=True, text=True, timeout=5)
        if result.returncode == 0:
            print("✅ Found 'ffmpeg' command directly (in PATH or via winget alias).")
            return "ffmpeg"
    except (FileNotFoundError, subprocess.TimeoutExpired):
        print("Could not find 'ffmpeg' directly. Searching common paths...")

    # 2. Fallback to checking common paths
    for path_template in FFMPEG_PATHS:
        path = os.path.expanduser(path_template.format(os.getlogin()))
        
        # Handle wildcards for versioned folders (like from winget)
        if "*" in path:
            import glob
            possible_paths = glob.glob(path)
            if possible_paths:
                # Use the first match found
                if os.path.exists(possible_paths[0]):
                    print(f"✅ Found ffmpeg via wildcard path: {possible_paths[0]}")
                    return possible_paths[0]
        elif os.path.exists(path):
            print(f"✅ Found ffmpeg via standard path: {path}")
            return path
            
    return None

def test_ffmpeg():
    """Test if FFmpeg is working properly."""
    ffmpeg_path = find_ffmpeg()
    
    if not ffmpeg_path:
        print("❌ FFmpeg not found in PATH or common installation directories.")
        print("Please install FFmpeg and make sure it's in your PATH.")
        print("Windows: https://ffmpeg.org/download.html#build-windows")
        print("or run: winget install --id=Gyan.FFmpeg -e")
        return False
        
    try:
        # Try running FFmpeg version command
        result = subprocess.run([ffmpeg_path, "-version"], 
                              capture_output=True, text=True, timeout=10)
        
        if result.returncode == 0:
            print(f"✅ FFmpeg found and working: {ffmpeg_path}")
            print(f"Version: {result.stdout.splitlines()[0]}")
            return True
        else:
            print(f"❌ FFmpeg found but not working: {result.stderr}")
            return False
            
    except Exception as e:
        print(f"❌ Error running FFmpeg: {str(e)}")
        return False

def create_video_from_image(image_path, output_path, duration=3):
    """
    Create a video clip from an image.
    
    Args:
        image_path: Path to the image file
        output_path: Output video path
        duration: Duration in seconds (default: 3)
    
    Returns:
        True if successful, False otherwise
    """
    ffmpeg_path = find_ffmpeg()
    if not ffmpeg_path:
        raise FileNotFoundError("FFmpeg not found")
        
    # Ensure paths are absolute and properly formatted
    image_path = os.path.abspath(image_path)
    output_path = os.path.abspath(output_path)
    
    cmd = [
        ffmpeg_path, "-y", "-loop", "1", 
        "-i", str(image_path), # Ensure string
        "-t", str(duration), 
        "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
        "-r", "30", 
        str(output_path) # Ensure string
    ]
    
    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        print(f"❌ FFmpeg error: {result.stderr}")
        return False
    
    return True

def trim_video(video_path, output_path, duration=3):
    """
    Trim a video to a specific duration.
    
    Args:
        video_path: Path to the video file
        output_path: Output video path
        duration: Duration in seconds (default: 3)
    
    Returns:
        True if successful, False otherwise
    """
    ffmpeg_path = find_ffmpeg()
    if not ffmpeg_path:
        raise FileNotFoundError("FFmpeg not found")
        
    # Ensure paths are absolute and properly formatted
    video_path = os.path.abspath(video_path)
    output_path = os.path.abspath(output_path)
    
    cmd = [
        ffmpeg_path, "-y", 
        "-i", str(video_path), # Ensure string
        "-t", str(duration), 
        "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
        "-r", "30", 
        "-c:v", "libx264", "-preset", "fast",
        str(output_path) # Ensure string
    ]
    
    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        print(f"❌ FFmpeg error: {result.stderr}")
        return False
    
    return True

def concatenate_videos(video_paths, output_path):
    """
    Concatenate multiple videos into one.
    
    Args:
        video_paths: List of video paths
        output_path: Output video path
    
    Returns:
        True if successful, False otherwise
    """
    ffmpeg_path = find_ffmpeg()
    if not ffmpeg_path:
        raise FileNotFoundError("FFmpeg not found")
    
    # Create temporary concat file
    concat_file = os.path.join(os.path.dirname(output_path), "concat_list.txt")
    with open(concat_file, "w") as f:
        for video_path in video_paths:
            # Ensure path is absolute and converted to a string for the file list
            f.write(f"file '{os.path.abspath(video_path)}'\n")
    
    cmd = [
        ffmpeg_path, "-y", 
        "-f", "concat", "-safe", "0", 
        "-i", concat_file, 
        "-c", "copy", 
        str(output_path) # Ensure string
    ]
    
    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        print(f"❌ FFmpeg error: {result.stderr}")
        return False
    
    return True

def add_audio_to_video(video_path, audio_path, output_path):
    """
    Add audio to a video.
    
    Args:
        video_path: Path to the video file
        audio_path: Path to the audio file
        output_path: Output video path
    
    Returns:
        True if successful, False otherwise
    """
    ffmpeg_path = find_ffmpeg()
    if not ffmpeg_path:
        raise FileNotFoundError("FFmpeg not found")
        
    # Ensure paths are absolute and properly formatted
    video_path = os.path.abspath(video_path)
    audio_path = os.path.abspath(audio_path)
    output_path = os.path.abspath(output_path)
    
    cmd = [
        ffmpeg_path, "-y", 
        "-i", str(video_path), # Ensure string
        "-i", str(audio_path), # Ensure string
        "-c:v", "copy", 
        "-c:a", "aac", 
        "-shortest", 
        str(output_path) # Ensure string
    ]
    
    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        print(f"❌ FFmpeg error: {result.stderr}")
        return False
    
    return True

def burn_subtitles(video_path, srt_path, output_path):
    """
    Burn subtitles into a video file.
    """
    ffmpeg_path = find_ffmpeg()
    if not ffmpeg_path:
        raise FileNotFoundError("FFmpeg not found")
        
    video_path_str = str(Path(video_path).resolve())
    srt_path_obj = Path(srt_path).resolve()
    srt_dir = str(srt_path_obj.parent)
    srt_basename = srt_path_obj.name  # Use only the filename to avoid path parsing issues
    output_path_str = str(Path(output_path).resolve())

    # Run ffmpeg from the directory containing the SRT file so the filter can resolve it reliably on Windows
    cmd = [
        ffmpeg_path, "-y",
        "-i", video_path_str,
        "-vf", f"subtitles={srt_basename}:force_style='Alignment=2,Fontsize=22,PrimaryColour=&HFFFFFF&'",
        "-c:a", "copy",
        output_path_str
    ]
    
    print(f"Running subtitle burn command (cwd={srt_dir}): {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True, cwd=srt_dir)
    
    if result.returncode != 0:
        print(f"❌ FFmpeg error burning subtitles: {result.stderr}")
        return False
        
    return True

def change_audio_speed(audio_path, output_path, speed=1.2):
    """
    Change the speed of an audio file using ffmpeg.
    
    Args:
        audio_path: Path to the input audio file
        output_path: Path for the speed-adjusted audio file
        speed: Speed multiplier (e.g., 1.2 for 1.2x speed)
    
    Returns:
        True if successful, False otherwise
    """
    ffmpeg_path = find_ffmpeg()
    if not ffmpeg_path:
        raise FileNotFoundError("FFmpeg not found")
        
    audio_path = os.path.abspath(audio_path)
    output_path = os.path.abspath(output_path)
    
    # Use the 'atempo' audio filter to change speed.
    # To handle speeds > 2.0, atempo filters must be chained. Here we assume speed <= 2.0.
    cmd = [
        ffmpeg_path, "-y",
        "-i", str(audio_path), # Ensure string
        "-filter:a", f"atempo={speed}",
        str(output_path) # Ensure string
    ]
    
    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        print(f"❌ FFmpeg error changing audio speed: {result.stderr}")
        return False
    
    return True

if __name__ == "__main__":
    # Test FFmpeg when module is run directly
    if test_ffmpeg():
        print("FFmpeg is ready to use!")
    else:
        print("Please install FFmpeg or add it to your PATH.")
