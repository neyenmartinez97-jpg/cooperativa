import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'Cooperativa Púrpura Plan B',
        short_name: 'Plan B',
        description: 'Sistema de gestión de venta de agua y envases',
        theme_color: '#4c1d95',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'https://via.placeholder.com/192x192/4c1d95/ffffff?text=PLAN+B',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'https://via.placeholder.com/512x512/4c1d95/ffffff?text=PLAN+B',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
});