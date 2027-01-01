import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/omni-video-helper/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Gemini Omni 動画プロンプト補助ツール',
        short_name: 'Omni動画補助',
        description:
          '動き・カメラワーク・音声を選ぶだけで、Gemini Omni 向けの自然な動画生成プロンプトを作成します。',
        theme_color: '#2563eb',
        background_color: '#f6f7fb',
        display: 'standalone',
        scope: '/omni-video-helper/',
        start_url: '/omni-video-helper/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});