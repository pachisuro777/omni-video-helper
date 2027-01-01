import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/omni-video-helper/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'icon.svg',
        'apple-touch-icon-180x180.png',
      ],
      manifest: {
        id: '/omni-video-helper/',
        name: 'Gemini Omni 動画プロンプト補助ツール',
        short_name: 'Omni動画補助',
        description:
          '動き・カメラワーク・音声を選ぶだけで、Gemini Omni 向けの自然な動画生成プロンプトを作成します。',
        theme_color: '#2563eb',
        background_color: '#f6f7fb',
        display: 'standalone',
        start_url: '/omni-video-helper/',
        scope: '/omni-video-helper/',
        lang: 'ja',
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
      },
    }),
  ],
});