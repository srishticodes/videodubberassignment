import { AbsoluteFill, Audio, Img, Sequence, Video, staticFile } from 'remotion';
import React, { useMemo } from 'react';

// Removed unused zod schema and remotion hooks to reduce dead code

// Styles - Updated for Karaoke-style captions
const videoStyles = {
  // Container for the main title at the top
  titleContainer: {
    position: 'absolute',
    top: '180px', // Moved even higher, from 100px
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '0 40px',
  },
  titleText: {
    color: 'white',
    fontSize: '60px',
    fontWeight: 'bold',
    fontFamily: '"Inter", sans-serif',
    textShadow: '0px 4px 15px rgba(0, 0, 0, 1)',
  },
  // Container for the narrator script subtitles at the bottom
  subtitleContainer: {
    position: 'absolute',
    bottom: '80px',
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '0 40px',
  },
  subtitleText: {
    color: 'rgba(255, 255, 255, 0.7)', // Dimmed color for unspoken text
    fontSize: '50px',
    fontWeight: 'bold',
    fontFamily: '"Inter", sans-serif',
    lineHeight: 1.25,
    textShadow: '0px 5px 20px rgba(0, 0, 0, 1)',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: '10px 25px',
    borderRadius: '10px',
  },
  subtitleTextHighlighted: {
    color: '#FFFFFF', // Bright white for spoken text
  },
};

export const MyVideo = ({ scriptJson, audioPath, timelineAssets, totalDurationInFrames }) => {
  const { narratorScript, captionText } = useMemo(() => {
    const script = scriptJson?.scenes?.[0] || "Your script appears here.";
    const caption = scriptJson?.caption || "Your Caption";
    return { narratorScript: script, captionText: caption };
  }, [scriptJson]);

  // Re-implementing phrase-by-phrase subtitles
  const narratorTextParts = useMemo(() => {
    if (!narratorScript || timelineAssets.length === 0) return [];
    const words = narratorScript.split(' ');
    const parts = [];
    const numParts = timelineAssets.length;
    if (numParts === 0) return [""]; // Avoid division by zero
    const wordsPerPart = Math.ceil(words.length / numParts);

    for (let i = 0; i < numParts; i++) {
      parts.push(words.slice(i * wordsPerPart, (i + 1) * wordsPerPart).join(' '));
    }
    return parts;
  }, [narratorScript, timelineAssets]);

  if (timelineAssets.length === 0) {
    return (
      <AbsoluteFill style={{ ...videoStyles.subtitleContainer, backgroundColor: 'black' }}>
        <h1 style={videoStyles.subtitleText}>Waiting for assets...</h1>
      </AbsoluteFill>
    );
  }

  const clipDurationInFrames = Math.floor(totalDurationInFrames / timelineAssets.length);

  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      {audioPath && <Audio src={audioPath} />}

      {/* Layer 1: Animated Background Media (Unchanged) */}
      {timelineAssets.map((asset, index) => (
        <Sequence key={asset.src} from={index * clipDurationInFrames} durationInFrames={clipDurationInFrames}>
          <AbsoluteFill>
            {asset.type === 'image' ? (
              <Img src={staticFile(asset.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Video src={staticFile(asset.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} volume={0} loop />
            )}
          </AbsoluteFill>
        </Sequence>
      ))}

      {/* Layer 2: UI Overlay with Dynamic Subtitles */}
      <AbsoluteFill>
        {/* Main Title (Caption) at the Top - Static */}
        {captionText && (
          <div style={videoStyles.titleContainer}>
            <h2 style={videoStyles.titleText}>{captionText}</h2>
          </div>
        )}

        {/* Dynamic Phrase-by-Phrase Subtitles at the Bottom */}
        {narratorTextParts.map((text, index) => (
          <Sequence key={`sub-${index}`} from={index * clipDurationInFrames} durationInFrames={clipDurationInFrames}>
            <AbsoluteFill style={videoStyles.subtitleContainer}>
              <p style={videoStyles.subtitleText}>{text}</p>
            </AbsoluteFill>
          </Sequence>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};