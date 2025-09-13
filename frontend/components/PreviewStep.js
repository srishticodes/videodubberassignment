import React, { useMemo } from 'react';
import { Paper, Group, Title, Stack, Button, Center, Loader, Text, useMantineTheme } from '@mantine/core';
import { Player } from '@remotion/player';
import { MyVideo } from './MyVideo';

const API_URL = 'http://localhost:8000';

const PreviewStep = ({ audioPath, loadingAudio, scriptJson, script, assets, handleExportVideo, loadingRender }) => {
  const theme = useMantineTheme();
  
  // Centralize timeline and duration logic here
  const { timelineAssets, totalDurationInFrames } = useMemo(() => {
    if (!assets) {
      return { timelineAssets: [], totalDurationInFrames: 1 }; // Default to avoid errors
    }
    
    const images = assets.images || [];
    const videos = assets.videos || [];
    const timeline = [];

    // Create a timeline of up to 6 assets, alternating
    for (let i = 0; i < 3; i++) {
      if (images[i]) timeline.push({ type: 'image', src: images[i] });
      if (videos[i]) timeline.push({ type: 'video', src: videos[i] });
    }
    
    const clipDurationInFrames = 90; // 3 seconds per clip now
    const duration = Math.max(1, timeline.length * clipDurationInFrames);

    return { timelineAssets: timeline, totalDurationInFrames: duration };
  }, [assets]);

  if (!audioPath) return null;

  return (
    <Paper
      p={0}
      radius="lg"
      sx={(theme) => ({
        backgroundColor: theme.colors.dark[8],
        border: `1px solid ${theme.colors.dark[6]}`,
        overflow: 'hidden',
      })}
    >
      <div style={{
        padding: '16px 24px',
        borderBottom: `1px solid ${theme.colors.dark[6]}`,
        background: theme.colors.dark[7],
      }}>
        <Group position="center">
          <Title order={3} style={{fontWeight: 800, color: theme.white, textAlign: 'center', width: '100%' }}>3. Preview & Export</Title>
        </Group>
      </div>

      <div style={{padding: '24px'}}>
        <Stack spacing="lg">
          <div style={{
            borderRadius: '12px',
            overflow: 'hidden',
            height: '480px',
            background: '#0b0d10',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            {(loadingAudio || !assets) ? (
              <Center>
                <Loader />
                <Text ml="md" c="dimmed">{loadingAudio ? 'Generating audio...' : 'Loading video assets...'}</Text>
              </Center>
            ) : (
              <Player
                component={MyVideo}
                inputProps={{
                  scriptJson: scriptJson,
                  audioPath: `${API_URL}/${audioPath}`,
                  timelineAssets: timelineAssets,
                  totalDurationInFrames: totalDurationInFrames,
                }}
                durationInFrames={totalDurationInFrames}
                fps={30}
                compositionWidth={1080}
                compositionHeight={1920}
                style={{ width: '100%', height: '100%' }}
                controls
                loop
              />
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              onClick={handleExportVideo}
              loading={loadingRender}
              size="xl"
              radius="xl"
              style={{ minWidth: 340 }}
              sx={{
                background: 'linear-gradient(135deg, #FCC419 0%, #FD7E14 100%)',
                color: '#0b0d10',
                fontWeight: 800,
                boxShadow: '0 12px 30px rgba(253,126,20,0.40)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #FAB005 0%, #F76707 100%)',
                }
              }}
              leftSection={<span style={{fontSize: '22px'}}>📤</span>}
            >
              Export & Download Video
            </Button>
          </div>
        </Stack>
      </div>
    </Paper>
  );
};

export default PreviewStep;
