# Required packages: fastapi, uvicorn, requests, gTTS, python-multipart
# Install with: pip install fastapi uvicorn[standard] requests gTTS python-multipart python-dotenv

import os
import json
import random
import subprocess
import re
import math # Import math for calculations
from pathlib import Path
from typing import Dict, Any, Union
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse # Import FileResponse
from pydantic import BaseModel
from gtts import gTTS
# Add ffmpeg_utils import
from ffmpeg_utils import change_audio_speed, burn_subtitles

app = FastAPI(title="StoryShort Clone API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure tmp directory exists
tmp_dir = Path("tmp")
tmp_dir.mkdir(exist_ok=True)

def clean_script_for_tts(script_text: str) -> str:
    """Removes scene markers, captions, and other artifacts for clean TTS audio."""
    # Remove caption part first
    caption_index = script_text.find("Caption:")
    if caption_index != -1:
        script_text = script_text[:caption_index]
    
    # Remove scene markers like "Scene 1:", "Scene 2:", etc. using regex
    cleaned_text = re.sub(r'Scene \d+:', '', script_text, flags=re.IGNORECASE)
    # Remove separators
    cleaned_text = cleaned_text.replace('---', '')
    # Replace newlines with spaces and strip leading/trailing whitespace
    cleaned_text = ' '.join(cleaned_text.split())
    
    return cleaned_text

# Pydantic models for request/response
class ScriptRequest(BaseModel):
    topic: str
    tone: str = "viral, punchy, curiosity-driven"

class ScriptResponse(BaseModel):
    narrator_script: str = None
    caption_text: str = None
    raw_script: str = None # Fallback for display if JSON parsing fails

class AudioRequest(BaseModel):
    script: str # Expects only the clean narrator script

class AudioResponse(BaseModel):
    audio_path: str

class RenderRequest(BaseModel):
    asset_choice: Dict[str, Any] # Expects the {'images': [...], 'videos': [...]} object
    caption_text: str = None # For the main title (not yet used in ffmpeg)
    narrator_script: str = None # For the subtitles
    audio_path: str

class RenderResponse(BaseModel):
    video_path: str

def generate_srt(script: str, num_clips: int, clip_duration: float, srt_path: str):
    """Generates an SRT subtitle file from a script."""
    words = script.split()
    phrases = []
    if num_clips > 0:
        words_per_part = math.ceil(len(words) / num_clips)
        for i in range(num_clips):
            phrase = " ".join(words[i * words_per_part : (i + 1) * words_per_part])
            phrases.append(phrase)

    srt_content = ""
    start_time_s = 0.0
    for i, phrase in enumerate(phrases):
        end_time_s = start_time_s + clip_duration
        
        # Helper to format seconds into HH:MM:SS,ms
        def format_time(s):
            ms = int((s % 1) * 1000)
            s = int(s)
            h = s // 3600
            m = (s % 3600) // 60
            s = s % 60
            return f"{h:02}:{m:02}:{s:02},{ms:03}"

        srt_content += f"{i+1}\n"
        srt_content += f"{format_time(start_time_s)} --> {format_time(end_time_s)}\n"
        srt_content += f"{phrase}\n\n"
        
        start_time_s = end_time_s
    
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write(srt_content)
    print(f"Generated SRT file at {srt_path}")

@app.post("/generate-script", response_model=ScriptResponse)
def generate_script(request: ScriptRequest):
    """Generate a structured script using Google Gemini AI"""
    gemini_key = os.environ.get("GEMINI_API_KEY")
    if not gemini_key:
        print("WARN: GEMINI_API_KEY not set. Using fallback script.")
        return ScriptResponse(
            narrator_script=f"Discover the fascinating world of {request.topic}. What makes {request.topic} so intriguing and mysterious? The surprising truth about {request.topic} will shock you.",
            caption_text=f"Amazing {request.topic} Facts"
        )

    # New, more reliable prompt
    prompt = f"""You are a scriptwriter for short, viral social media videos.

Your task is to generate a script for the following topic: "{request.topic}" with a "{request.tone}" tone.

Please provide your response as a single, clean JSON object with the following exact structure, and nothing else:
{{
  "narrator_script": "A single, cohesive paragraph for a text-to-speech narrator. It should be 3-4 sentences long and flow naturally. Do NOT include markers like 'Scene 1' or '---'.",
  "caption_text": "A short, punchy caption for on-screen text, between 4 and 8 words."
}}
"""

    try:
        print(f"Generating script for topic: {request.topic} using Gemini AI")
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={gemini_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.7, "maxOutputTokens": 500}
            },
            timeout=30
        )
        response.raise_for_status()
        data = response.json()
        
        if 'candidates' in data and len(data['candidates']) > 0:
            script_text = data['candidates'][0]['content']['parts'][0]['text'].strip()
            print(f"✅ Gemini API raw response: {script_text}")
            
            try:
                start = script_text.find('{')
                end = script_text.rfind('}') + 1
                if start != -1 and end > start:
                    json_str = script_text[start:end]
                    parsed_json = json.loads(json_str)
                    
                    if "narrator_script" in parsed_json and "caption_text" in parsed_json:
                        print("Successfully parsed new JSON structure from Gemini")
                        return ScriptResponse(
                            narrator_script=parsed_json["narrator_script"],
                            caption_text=parsed_json["caption_text"]
                        )
                
                print("⚠️ Failed to parse new JSON structure, returning raw text.")
                return ScriptResponse(raw_script=script_text)
            except json.JSONDecodeError:
                print(f"⚠️ JSON parsing failed, returning raw text.")
                return ScriptResponse(raw_script=script_text)
        else:
            raise Exception("No response from Gemini API")
            
    except requests.exceptions.RequestException as e:
        print(f"Gemini API request failed: {e}")
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")
    except Exception as e:
        print(f"Error generating script: {e}")
        raise HTTPException(status_code=500, detail=f"Error generating script: {str(e)}")

@app.post("/generate-audio", response_model=AudioResponse)
def generate_audio(request: AudioRequest):
    """Generate TTS audio from a clean script using gTTS and speed it up."""
    try:
        text_to_speak = request.script.strip()
        if not text_to_speak:
            raise HTTPException(status_code=400, detail="No text content found to convert to audio")
        
        print(f"Generating audio for clean script: {text_to_speak[:100]}...")
        
        # Generate a temporary path for the original-speed audio
        original_audio_path = f"tmp/audio_{random.randint(10000, 99999)}_original.mp3"
        tts = gTTS(text=text_to_speak, lang='en', slow=False)
        tts.save(original_audio_path)
        
        # Now, create a new path for the sped-up audio
        sped_up_audio_path = f"tmp/audio_{random.randint(10000, 99999)}_1.2x.mp3"
        print(f"Changing audio speed to 1.2x for {original_audio_path}")
        
        # Use our new ffmpeg utility to change the speed
        if not change_audio_speed(original_audio_path, sped_up_audio_path, speed=1.2):
            # If speeding up fails, fall back to the original audio to avoid a hard error
            print("⚠️ Warning: Could not speed up audio. Falling back to original.")
            return AudioResponse(audio_path=original_audio_path)
            
        print(f"Sped-up audio saved to: {sped_up_audio_path}")
        # Clean up the original file
        try:
            os.remove(original_audio_path)
        except OSError as e:
            print(f"Error removing original audio file: {e}")
            
        return AudioResponse(audio_path=sped_up_audio_path)
        
    except Exception as e:
        print(f"Error generating audio: {e}")
        raise HTTPException(status_code=500, detail=f"Error generating audio: {str(e)}")

@app.post("/render-final")
async def render_final(request: RenderRequest):
    """Render final video by combining assets with audio and subtitles"""
    
    try:
        # Import ffmpeg utilities
        from ffmpeg_utils import (
            test_ffmpeg, 
            create_video_from_image, trim_video, 
            concatenate_videos, add_audio_to_video
        )
        
        # Check if FFmpeg is available and working
        if not test_ffmpeg():
            raise HTTPException(
                status_code=500, 
                detail="FFmpeg is not working properly. Please install FFmpeg and ensure it's in your PATH."
            )
        
        # Get the chosen assets from the request
        chosen_assets = request.asset_choice
        image_urls = chosen_assets.get("images", [])
        video_urls = chosen_assets.get("videos", [])

        # The URLs from frontend are like '/assets/image1.jpg', convert them to local file paths
        assets_dir = Path("assets")
        image_paths = [assets_dir / Path(url).name for url in image_urls]
        video_paths = [assets_dir / Path(url).name for url in video_urls]
        
        print(f"Received asset choices: {len(image_paths)} images, {len(video_paths)} videos")
        
        # Create clips directory
        clips_dir = tmp_dir / "clips"
        clips_dir.mkdir(exist_ok=True)
        
        # Process all clips using our utility functions
        clip_paths = []
        
        # Create a timeline alternating between images and videos
        timeline = []
        for i in range(max(len(image_paths), len(video_paths))):
            if i < len(image_paths):
                timeline.append({'type': 'image', 'path': image_paths[i]})
            if i < len(video_paths):
                timeline.append({'type': 'video', 'path': video_paths[i]})

        for i, asset in enumerate(timeline):
            output_clip = clips_dir / f"clip_{i}.mp4"
            if asset['type'] == 'image':
                print(f"Creating image clip {i+1}/{len(timeline)}: {output_clip.name}")
                if create_video_from_image(asset['path'], output_clip):
                    clip_paths.append(str(output_clip))
                else:
                    print(f"⚠️ Failed to create video from image: {asset['path']}")
            else: # video
                print(f"Creating video clip {i+1}/{len(timeline)}: {output_clip.name}")
                if trim_video(asset['path'], output_clip):
                    clip_paths.append(str(output_clip))
                else:
                    print(f"⚠️ Failed to trim video: {asset['path']}")
        
        # Make sure we have clips to work with
        if not clip_paths:
            raise HTTPException(status_code=500, detail="Failed to create any video clips from the chosen assets")
        
        # Concatenate all clips
        combined_video = tmp_dir / "combined_video.mp4"
        print("Concatenating video clips...")
        
        if not concatenate_videos(clip_paths, combined_video):
            raise HTTPException(status_code=500, detail="Failed to concatenate video clips")
        
        # Step 1: Add audio to the combined video
        video_with_audio_path = tmp_dir / f"audio_{random.randint(10000, 99999)}.mp4"
        print(f"Adding audio and creating intermediate video: {video_with_audio_path.name}")
        if not add_audio_to_video(combined_video, request.audio_path, video_with_audio_path):
            raise HTTPException(status_code=500, detail="Failed to add audio to video")

        # Step 2: Burn subtitles if script is provided
        if request.narrator_script:
            srt_path = str(tmp_dir / "subs.srt")
            generate_srt(request.narrator_script, len(clip_paths), 3.0, srt_path) # Assuming clip_duration is 3.0 for now
            
            final_video_path = tmp_dir / f"final_{random.randint(10000, 99999)}.mp4"
            print(f"Burning subtitles into final video: {final_video_path.name}")
            
            if not burn_subtitles(video_with_audio_path, srt_path, final_video_path):
                raise HTTPException(status_code=500, detail="Failed to burn subtitles into video")
                
            return FileResponse(path=final_video_path, media_type='video/mp4', filename='shortstory_video.mp4')
        else:
            # If no subtitles, return the video with audio
            print("No narrator script provided, skipping subtitle burn.")
            return FileResponse(path=video_with_audio_path, media_type='video/mp4', filename='shortstory_video.mp4')

    except Exception as e:
        print(f"Error rendering video: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error rendering video: {str(e)}")

# Mount static files to serve tmp directory and assets
app.mount("/tmp", StaticFiles(directory="tmp"), name="tmp")

# Mount assets directory for frontend access
assets_dir = Path("assets")
if assets_dir.exists():
    app.mount("/assets", StaticFiles(directory="assets"), name="assets")

@app.get("/")
def root():
    """Health check endpoint"""
    return {"message": "StoryShort Clone API is running"}

@app.get("/pick-assets")
def pick_assets():
    """Return available assets for the frontend"""
    assets_dir = Path("assets")
    if not assets_dir.exists():
        return {
            "images": ["/assets/image1.jpg", "/assets/image2.jpg", "/assets/image3.jpg"],
            "videos": ["/assets/video1.mp4", "/assets/video2.mp4", "/assets/video3.mp4"]
        }
    
    # Find image and video files
    image_files = list(assets_dir.glob("*.jpg")) + list(assets_dir.glob("*.png")) + list(assets_dir.glob("*.jpeg"))
    video_files = list(assets_dir.glob("*.mp4")) + list(assets_dir.glob("*.mov")) + list(assets_dir.glob("*.avi"))
    
    # Convert to relative paths for frontend
    images = [f"/assets/{f.name}" for f in image_files]
    videos = [f"/assets/{f.name}" for f in video_files]
    
    return {
        "images": images if images else ["/assets/image1.jpg", "/assets/image2.jpg", "/assets/image3.jpg"],
        "videos": videos if videos else ["/assets/video1.mp4", "/assets/video2.mp4", "/assets/video3.mp4"]
    }

@app.get("/test-gemini")
def test_gemini():
    """Test Gemini API connection"""
    gemini_key = os.environ.get("GEMINI_API_KEY")
    if not gemini_key:
        return {"error": "GEMINI_API_KEY not set"}
    
    try:
        response = requests.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={gemini_key}",
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{
                    "parts": [{"text": "Say hello in one word"}]
                }]
            },
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            return {
                "status": "success",
                "message": "Gemini API working",
                "response": data.get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text', 'No response')
            }
        else:
            return {
                "status": "error",
                "code": response.status_code,
                "message": response.text
            }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }

@app.get("/health")
def health_check():
    """Detailed health check"""
    assets_dir = Path("assets")
    tmp_dir = Path("tmp")
    
    return {
        "status": "healthy",
        "assets_directory_exists": assets_dir.exists(),
        "tmp_directory_exists": tmp_dir.exists(),
        "gemini_key_set": bool(os.environ.get("GEMINI_API_KEY"))
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)