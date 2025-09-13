import React from 'react';
import { Title, Text } from '@mantine/core';

const Header = () => {
  return (
    <div style={{
      padding: '30px 40px',
      borderBottom: '1px solid #2C2E33',
      background: '#111318'
    }}>
      {/* Row with badge and centered title */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 56 }}>
        {/* Badge pinned to the left */}
        <div style={{
          position: 'absolute',
          left: 0,
          background: 'linear-gradient(135deg, #FFD43B, #F59F00)',
          color: '#0b0d10',
          borderRadius: 999,
          padding: '8px 16px',
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          boxShadow: '0 6px 18px rgba(245,159,0,0.25)'
        }}>
          <span style={{ fontSize: 16 }}>🌀</span>
          <span style={{ fontSize: 14 }}>Powered by Gemini AI</span>
        </div>

        {/* Centered title */}
        <Title order={1} style={{
          fontWeight: 900,
          letterSpacing: '-0.5px',
          color: '#fff',
          margin: 0,
          textAlign: 'center',
          width: '100%'
        }}>
          Short stories
        </Title>
      </div>

      <Text c="dimmed" mt={8} style={{ textAlign: 'center' }}>Our AI creation tool crafts viral short stories for you.</Text>
    </div>
  );
};

export default Header;
