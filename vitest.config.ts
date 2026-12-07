import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@long18/engine-core': path.resolve(__dirname, 'packages/engine-core/src'),
      '@long18/engine-world': path.resolve(__dirname, 'packages/engine-world/src'),
      '@long18/engine-audio': path.resolve(__dirname, 'packages/engine-audio/src'),
      '@long18/styles': path.resolve(__dirname, 'styles'),
      '@long18/content': path.resolve(__dirname, 'content'),
      '@long18/i18n': path.resolve(__dirname, 'i18n'),
      '@long18/stages': path.resolve(__dirname, 'src/engine/stages'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    setupFiles: ['./tests/setup-audio.ts', './tests/setup-analytics.ts', './tests/setup-jest-dom.ts'],
  },
});