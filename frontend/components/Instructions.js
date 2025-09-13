import React from 'react';
import { Paper, Title, Text, Stack, useMantineTheme } from '@mantine/core';

const Instructions = () => {
  const theme = useMantineTheme();

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 'min(1200px, 100%)' }}>
        <Stack spacing={24}>
          {/* Hero: Generate with AI */}
          <Paper
            p="xl"
            radius="lg"
            sx={(theme) => ({
              backgroundColor: theme.colors.dark[8],
              border: `1px solid ${theme.colors.dark[6]}`,
            })}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Icon + Heading row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center', marginBottom: 8 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #3b5bdb, #5c7cfa)',
                  width: 44, height: 44, borderRadius: '50%', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: '#fff'
                }}>✨</div>
                <div style={{ textAlign: 'left' }}>
                  <Title order={2} style={{ fontWeight: 900, color: theme.white, margin: 0, lineHeight: 1.1 }}>Generate with AI</Title>
                  <Text c="dimmed" style={{ marginTop: 4 }}>Let AI generate everything else in seconds.</Text>
                </div>
              </div>

              {/* Body description */}
              <Text mt={6} c="dimmed" style={{ maxWidth: 800, textAlign: 'center' }}>
                Generate a script with AI or use your own, then generate a video in seconds.
              </Text>
            </div>
          </Paper>

          {/* Quick Guide */}
          <Paper 
            p="xl" 
            radius="lg" 
            sx={(theme) => ({
              backgroundColor: theme.colors.dark[8],
              border: `1px solid ${theme.colors.dark[6]}`,
            })}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Icon + Quick Guide on one line */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 12 }}>
                <div style={{
                  background: 'linear-gradient(135deg, #6c4cf7, #a06bff)',
                  width: 30, height: 30, borderRadius: '50%', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: '16px', color: '#fff'
                }}>💡</div>
                <Title order={4} style={{fontWeight: 700, color: theme.white, margin: 0, lineHeight: 1}}>Quick Guide</Title>
              </div>
              
              <div style={{ maxWidth: 900, textAlign: 'center' }}>
                <Text c="dimmed" size="sm" style={{ marginBottom: 6 }}>
                  <b>1. Generate Script:</b> Enter a topic and let AI create a script for you.
                </Text>
                <Text c="dimmed" size="sm" style={{ marginBottom: 6 }}>
                  <b>2. Generate Audio:</b> Convert your script into a realistic voiceover.
                </Text>
                <Text c="dimmed" size="sm">
                  <b>3. Preview & Export:</b> Watch your video and export the final MP4.
                </Text>
              </div>
            </div>
          </Paper>
        </Stack>
      </div>
    </div>
  );
};

export default Instructions;
