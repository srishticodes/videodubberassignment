import React from 'react';
import { Paper, Group, Title, Stack, Textarea, Button, Text, useMantineTheme } from '@mantine/core';

const API_URL = 'http://localhost:8000';

const AudioStep = ({ script, setScript, handleGenerateAudio, loadingAudio, audioPath }) => {
  const theme = useMantineTheme();
  if (!script) return null;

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
          <Title order={3} style={{fontWeight: 800, color: theme.white, textAlign: 'center', width: '100%' }}>2. Review & Generate Audio</Title>
        </Group>
      </div>

      <div style={{padding: '24px'}}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 'min(1400px, 100%)' }}>
            <Stack spacing={24}>

              <Textarea
                label="Generated Script"
                value={script}
                onChange={(e) => setScript(e.target.value)}
                minRows={10}
                autosize
                size="lg"
                radius="md"
                styles={{
                  label: { fontSize: 18, marginBottom: 8 },
                  input: { fontFamily: 'monospace', backgroundColor: theme.colors.dark[8], color: theme.white, fontSize: 16, width: '100%' },
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <Button
                  onClick={handleGenerateAudio}
                  loading={loadingAudio}
                  size="xl"
                  radius="xl"
                  style={{ minWidth: 320 }}
                  sx={{
                    background: 'linear-gradient(135deg, #6c4cf7 0%, #a06bff 100%)',
                    boxShadow: '0 12px 30px rgba(108,76,247,0.40)',
                    fontWeight: 800,
                    '&:hover': {
                      background: 'linear-gradient(135deg, #5a3be6 0%, #8b5cff 100%)',
                    }
                  }}
                  leftSection={<span style={{fontSize: '22px'}}>🔊</span>}
                >
                  Generate Audio
                </Button>
              </div>

              {audioPath && (
                <div style={{ marginTop: 8 }}>
                  <Text size="sm" fw={600} mb="xs" c="dimmed">Audio Preview:</Text>
                  <audio
                    controls
                    style={{ width: '100%' }}
                    src={`${API_URL}/${audioPath}`}
                  >
                    Your browser does not support the audio element.
                  </audio>
                </div>
              )}
            </Stack>
          </div>
        </div>
      </div>
    </Paper>
  );
};

export default AudioStep;
