import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { resolve } from 'path';

// @ts-expect-error -- the dev-only plugin is plain .mjs with no declaration file
import { localOwnerPlugin } from './scripts/vite/local-owner-plugin.mjs';

export default defineConfig({
  plugins: [react(), tailwindcss(), localOwnerPlugin()],
  resolve: {
    alias: {
      '@portfolio/engine-audio': resolve(__dirname, 'packages/engine-audio/src'),
      '@long18/engine-core': resolve(__dirname, 'packages/engine-core/src'),
      '@long18/engine-world': resolve(__dirname, 'packages/engine-world/src'),
    },
  },
  build: {
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
        },
      },
    },
  },
});
