import React from 'react';
import { Paper, Group, Title, Stack, TextInput, Select, Button, useMantineTheme } from '@mantine/core';

const ScriptStep = ({ topic, setTopic, tone, setTone, handleGenerateScript, loadingScript }) => {
  const theme = useMantineTheme();
  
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
          <Title order={3} style={{ fontWeight: 800, color: theme.white, textAlign: 'center', width: '100%' }}>1. Create Your Script</Title>
        </Group>
      </div>

      <div style={{padding: '24px'}}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {/* Wider form to utilize right-side space */}
          <div style={{ width: 'min(1400px, 100%)' }}>
            <Stack spacing={24}>

              <TextInput
                label="Video Topic"
                placeholder="e.g., The mysteries of the deep ocean, Future of AI, etc."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                size="lg"
                radius="md"
                required
                styles={{
                  label: { fontSize: 18, marginBottom: 8 },
                  input: { fontSize: 18, height: 54, width: '100%' },
                }}
                withAsterisk
              />

              <Select
                label="Tone"
                placeholder="Select tone"
                value={tone}
                onChange={setTone}
                data={[
                  { value: 'viral, punchy, curiosity-driven', label: 'Viral & Punchy' },
                  { value: 'informative, educational', label: 'Informative' },
                  { value: 'inspirational, motivational', label: 'Inspirational' },
                  { value: 'humorous, entertaining', label: 'Humorous' },
                ]}
                size="lg"
                radius="md"
                styles={{
                  label: { fontSize: 18, marginBottom: 8 },
                  input: { fontSize: 18, height: 54, width: '100%' },
                }}
                rightSection={<></>}
              />

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <Button
                  onClick={handleGenerateScript}
                  loading={loadingScript}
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
                  leftSection={<span style={{fontSize: '22px'}}>✨</span>}
                >
                  Generate Script
                </Button>
              </div>
            </Stack>
          </div>
        </div>
      </div>
    </Paper>
  );
};

export default ScriptStep;
