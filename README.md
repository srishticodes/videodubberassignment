# StoryShort Clone

A small full‑stack app that generates vertical short videos from a user topic. The frontend (Next.js + React + Mantine) guides you through script → audio → preview → export. The backend (FastAPI + FFmpeg + gTTS) synthesizes narration audio and assembles a final MP4.

## Features

- Script generation using Google Gemini API (optional) with a robust JSON prompt; clean fallback if no API key
- Text‑to‑speech narration via gTTS, sped up using FFmpeg for punchier delivery
- Asset selection pipeline that alternates images and videos into 3‑second clips
- Remotion Player preview (1080×1920) with caption at top and phrase‑by‑phrase subtitles at bottom
- One‑click export that muxes audio, concatenates clips, and optionally burns subtitles

## Tech Stack

- Frontend: Next.js (React), Mantine UI, Remotion Player, Axios
- Backend: FastAPI, gTTS, FFmpeg (invoked via Python subprocess)
- Optional AI: Google Gemini API (via REST) for script generation

## Project Structure

```
shortstoryclone/
├─ frontend/                      # Next.js app (JavaScript)
│  ├─ pages/
│  │  ├─ _app.js                  # Mantine provider & theme
│  │  ├─ _document.js             # Font preconnect + SSR helpers
│  │  └─ index.js                 # Main app page & flow
│  ├─ components/
│  │  ├─ layout/Header.js         # App header
│  │  ├─ Instructions.js          # Hero + quick guide
│  │  ├─ ScriptStep.js            # Step 1: topic & tone
│  │  ├─ AudioStep.js             # Step 2: script edit & generate audio
│  │  ├─ PreviewStep.js           # Step 3: Remotion preview & export
│  │  └─ MyVideo.jsx              # Remotion composition
│  └─ public/assets/              # 3 images + 3 short videos for preview
├─ backend/
│  ├─ main.py                     # FastAPI app & endpoints
│  ├─ ffmpeg_utils.py             # FFmpeg helper functions
│  ├─ requirements.txt            # Backend dependencies
│  ├─ assets/                     # Same assets as frontend/public/assets
│  └─ tmp/                        # Generated audio/video (gitignored)
├─ .gitignore
└─ README.md
```

## Prerequisites

- Node.js ≥ 16
- Python 3.10+
- FFmpeg installed and on PATH
- Optional: Google Gemini API key (`GEMINI_API_KEY`)

## Set Up Assets

Prepare 3 images (JPG/PNG) and 3 short videos (MP4/MOV). Place the same files with the same names in both locations:

- `frontend/public/assets/` → e.g. `image1.jpg`, `image2.jpg`, `image3.jpg`, `video1.mp4`, `video2.mp4`, `video3.mp4`
- `backend/assets/` → same filenames as above

The app will read from these folders to build the timeline.

## Backend Setup

```bash
cd backend
python -m venv venv
# Windows PowerShell
.\venv\Scripts\activate

pip install -r requirements.txt
```

Optional: set your Gemini API key (if omitted, the backend returns a clean fallback script):

```powershell
# PowerShell
$env:GEMINI_API_KEY="your_api_key_here"
```

Run the API server:

```bash
uvicorn main:app --reload
```

The backend serves:
- `POST /generate-script` → uses Gemini if `GEMINI_API_KEY` is set, else returns fallback
- `POST /generate-audio` → generates TTS MP3 and speeds it up to 1.2× via FFmpeg
- `POST /render-final` → concatenates clips, adds audio, optionally burns SRT subtitles, returns MP4
- `GET /pick-assets` → lists available images/videos from `backend/assets`
- Static mounts: `/assets` and `/tmp`

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. The frontend is configured to call the backend at `http://localhost:8000` (see `index.js`). If you change ports, update that constant.

## How It Works (Recording via TTS)

This app implements “recording” by synthesizing narration with text‑to‑speech rather than a live microphone:

1. You enter a topic and click “Generate Script.” The backend returns a narrator paragraph and a short caption (from Gemini or the fallback).
2. In “Review & Generate Audio,” the script is editable. Clicking “Generate Audio” sends the clean narrator text to the backend.
3. The backend uses gTTS to create an MP3, then calls FFmpeg to apply a 1.2× speedup. The resulting file is made available under `/tmp` and streamed by the UI for preview.
4. Preview uses Remotion’s `Player` to render a 1080×1920 composition that alternates up to 6 assets (image/video) in 3‑second clips, overlays the caption at the top, and shows phrase‑by‑phrase subtitles at the bottom.
5. Export calls `/render-final`, which builds clips, concatenates them, muxes in the narration, and optionally burns subtitles generated from the narrator text. The endpoint streams back the final MP4 for download.

If you want true microphone capture, add a `getUserMedia` flow on the frontend and an upload endpoint to accept the recorded audio. The current build is TTS‑first for consistency and speed.

## Troubleshooting

- FFmpeg not found: ensure FFmpeg is installed and available in PATH
- Audio preview blocked: browsers may block autoplay—click the preview area to enable audio
- Gemini errors or timeouts: verify `GEMINI_API_KEY` and network; fallback script works without the key
- Missing assets: verify files exist in both `frontend/public/assets` and `backend/assets`
- Windows path issues (subtitles): subtitle burn runs with `cwd` set to the SRT directory to avoid path parsing problems

## Notes

- Runtime outputs in `backend/tmp/` and heavy assets are ignored by `.gitignore`.
- Frontend theming is handled in `pages/_app.js` via Mantine’s `MantineProvider`.
- Remotion is used only for preview in the browser; final export is assembled by FFmpeg on the backend.
