import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// @ts-expect-error -- the dev-only plugin is plain .mjs with no declaration file
import { localOwnerPlugin } from './scripts/vite/local-owner-plugin.mjs';

export default defineConfig({
  plugins: [react(), tailwindcss(), localOwnerPlugin()],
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
