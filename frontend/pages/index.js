import { useState, useEffect } from 'react';
import { Container, Stack, Alert, AppShell } from '@mantine/core';
import axios from 'axios';

import Header from '../components/layout/Header';
import Instructions from '../components/Instructions';
import ScriptStep from '../components/ScriptStep';
import AudioStep from '../components/AudioStep';
import PreviewStep from '../components/PreviewStep';

const API_URL = 'http://localhost:8000';

export default function Home() {
  // Form state
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('viral, punchy, curiosity-driven');

  // Content state
  const [narratorScript, setNarratorScript] = useState('');
  const [captionText, setCaptionText] = useState('');
  const [displayScript, setDisplayScript] = useState(''); // What user sees in the textarea
  const [audioPath, setAudioPath] = useState('');
  const [assets, setAssets] = useState(null);

  // UI state
  const [loadingScript, setLoadingScript] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [loadingRender, setLoadingRender] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Clear messages
  const clearMessages = () => {
    setError('');
    setSuccess('');
  };
  
  // Handle user edits to the script
  const handleDisplayScriptChange = (newScriptValue) => {
    setDisplayScript(newScriptValue);
    const captionMarker = '\n\nCaption:';
    const captionIndex = newScriptValue.lastIndexOf(captionMarker);
    
    if (captionIndex !== -1) {
      setNarratorScript(newScriptValue.substring(0, captionIndex));
      setCaptionText(newScriptValue.substring(captionIndex + captionMarker.length).trim());
    } else {
      setNarratorScript(newScriptValue);
      setCaptionText('');
    }
  };

  // Load assets on mount
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await axios.get(`${API_URL}/pick-assets`);
        if (response.data && response.data.images && response.data.videos) {
          setAssets(response.data);
        } else {
          throw new Error("Invalid asset data received from API");
        }
      } catch (err) {
        console.error('Error loading assets, using fallback:', err);
        setAssets({
          images: ["/assets/image1.jpg", "/assets/image2.jpg", "/assets/image3.jpg"],
          videos: ["/assets/video1.mp4", "/assets/video2.mp4", "/assets/video3.mp4"]
        });
      }
    };
    fetchAssets();
  }, []);

  // Generate script
  const handleGenerateScript = async () => {
    if (!topic) {
      setError('Please enter a topic');
      return;
    }

    clearMessages();
    setLoadingScript(true);
    setDisplayScript('');
    setNarratorScript('');
    setCaptionText('');
    setAudioPath('');

    try {
      const response = await axios.post(`${API_URL}/generate-script`, { topic, tone });
      const { narrator_script, caption_text, raw_script } = response.data;

      if (narrator_script && caption_text) {
        setNarratorScript(narrator_script);
        setCaptionText(caption_text);
        setDisplayScript(`${narrator_script}\n\nCaption: ${caption_text}`);
        setSuccess('Script generated successfully!');
      } else {
        setDisplayScript(raw_script || 'Failed to generate script. Please try again.');
        setError('Could not parse script from AI. Please try regenerating.');
      }
    } catch (err) {
      console.error('Error generating script:', err);
      setError(`Failed to generate script. ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoadingScript(false);
    }
  };

  // Generate audio
  const handleGenerateAudio = async () => {
    if (!narratorScript) {
      setError('Please generate a script with valid content first');
      return;
    }

    clearMessages();
    setLoadingAudio(true);

    try {
      const payload = { script: narratorScript };
      const response = await axios.post(`${API_URL}/generate-audio`, payload);
      setAudioPath(response.data.audio_path);
      setSuccess('Audio generated successfully!');
    } catch (err) {
      console.error('Error generating audio:', err);
      setError(`Failed to generate audio. ${err.response?.data?.detail || err.message}`);
    } finally {
      setLoadingAudio(false);
    }
  };

  // Export video
  const handleExportVideo = async () => {
    if (!audioPath) {
      setError('Please generate audio first');
      return;
    }

    clearMessages();
    setLoadingRender(true);

    try {
      const payload = {
        audio_path: audioPath,
        asset_choice: {
          images: assets?.images || [],
          videos: assets?.videos || []
        },
        caption_text: captionText,
        narrator_script: narratorScript,
      };

      const response = await axios.post(`${API_URL}/render-final`, payload, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'shortstory_video.mp4');
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      link.remove();

      setSuccess('Video exported successfully! Download should start automatically.');
    } catch (err) {
      console.error('Error exporting video:', err);
      let detail = 'An unknown error occurred during export.';
      if (err.response && err.response.data) {
        try {
          const errorBlob = await err.response.data.text();
          const errorJson = JSON.parse(errorBlob);
          detail = errorJson.detail || 'Failed to process video on the server.';
        } catch (parseError) {
          console.error("Could not parse error response:", parseError);
          detail = 'Server returned an unreadable error. Check backend logs.';
        }
      }
      setError(`Export failed: ${detail}`);
    } finally {
      setLoadingRender(false);
    }
  };

  return (
    <AppShell
      padding={0}
      styles={{
        main: {
          backgroundColor: '#0b0d10',
          color: '#fff',
          paddingLeft: 0,
        },
      }}
    >
      <Header />

      <div style={{ padding: '40px' }}>
        <Container size={1200} px={0}>
          <Stack spacing={30}>
            <Instructions />

            {error && <Alert color="red" onClose={clearMessages} withCloseButton radius="md" styles={{ closeButton: { width: 24, height: 24 } }}>{error}</Alert>}
            {success && <Alert color="green" onClose={clearMessages} withCloseButton radius="md" styles={{ closeButton: { width: 24, height: 24 } }}>{success}</Alert>}

            <ScriptStep
              topic={topic}
              setTopic={setTopic}
              tone={tone}
              setTone={setTone}
              handleGenerateScript={handleGenerateScript}
              loadingScript={loadingScript}
            />

            <AudioStep
              script={displayScript}
              setScript={handleDisplayScriptChange}
              handleGenerateAudio={handleGenerateAudio}
              loadingAudio={loadingAudio}
              audioPath={audioPath}
            />

            <PreviewStep
              audioPath={audioPath}
              loadingAudio={loadingAudio}
              scriptJson={{ caption: captionText, scenes: [narratorScript] }}
              script={displayScript}
              assets={assets}
              handleExportVideo={handleExportVideo}
              loadingRender={loadingRender}
            />
          </Stack>
        </Container>
      </div>
    </AppShell>
  );
}