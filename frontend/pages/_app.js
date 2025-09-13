import Head from 'next/head';
import { MantineProvider } from '@mantine/core';
import React from 'react';

export default function App(props) {
  const { Component, pageProps } = props;

  return (
    <>
      <Head>
        <title>StoryShort Clone</title>
        <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width" />
        <link rel="shortcut icon" href="/favicon.ico" />
      </Head>

      {/* Hard global fallback to guarantee dark background and white text */}
      <style jsx global>{`
        html, body, #__next { background-color: #0b0d10; color: #ffffff; }
      `}</style>

      <MantineProvider
        withGlobalStyles
        withNormalizeCSS
        theme={{
          colorScheme: 'dark',
          primaryColor: 'grape',
          primaryShade: 5,
          fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
          headings: { fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif' },
          colors: {
            grape: ['#f8f0ff','#eedcff','#e0bfff','#d09dff','#b975ff','#9f66ff','#8b5cff','#7b5cff','#6c4cf7','#5a3be6'],
            dark: ['#d5d7e0','#acaebf','#8c8fa3','#666980','#4d4f66','#34354a','#2b2c3d','#1d1f2b','#14151f','#0b0d10'],
            yellow: ['#FFF9E0','#FFF3BF','#FFEC99','#FFE066','#FFD43B','#FCC419','#FAB005','#F59F00','#F08C00','#E67700'],
          },
          radius: { xs: 6, sm: 10, md: 14, lg: 18, xl: 999 },
          components: {
            Button: { defaultProps: { radius: 'xl', size: 'md' }, styles: () => ({ root: { fontWeight: 700 } }) },
            Paper: { styles: (theme) => ({ root: { backgroundColor: theme.colors.dark[8], borderColor: theme.colors.dark[6] } }) },
            TextInput: { styles: (theme) => ({ input: { backgroundColor: theme.colors.dark[8], color: theme.white, borderColor: theme.colors.dark[6] }, label: { color: theme.white } }) },
            Select: { styles: (theme) => ({ input: { backgroundColor: theme.colors.dark[8], color: theme.white, borderColor: theme.colors.dark[6] }, label: { color: theme.white } }) },
            Textarea: { styles: (theme) => ({ input: { backgroundColor: theme.colors.dark[8], color: theme.white, borderColor: theme.colors.dark[6] }, label: { color: theme.white } }) },
            Title: { styles: (theme) => ({ root: { color: theme.white } }) },
            Text: { styles: (theme) => ({ root: { color: theme.white } }) },
          },
        }}
        styles={(theme) => ({ html: { fontSize: '17px' } })}
      >
        <Component {...pageProps} />
      </MantineProvider>
    </>
  );
}
