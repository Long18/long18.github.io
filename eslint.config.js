import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

const coreBoundaryMessage =
  'engine/core must stay pure: no three, React, Howler, GSAP, or DOM APIs';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      '.next/**',
      'out/**',
      'public/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['tests/e2e/**/*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: {
        URL: 'readonly',
      },
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        require: 'readonly',
        Buffer: 'readonly',
        global: 'readonly',
      },
    },
  },
  {
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.ts', 'vite.config.ts', 'vitest.config.ts'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    files: ['src/engine/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: coreBoundaryMessage },
            { name: 'react-dom', message: coreBoundaryMessage },
            { name: 'react-dom/client', message: coreBoundaryMessage },
            { name: 'three', message: coreBoundaryMessage },
            { name: 'howler', message: coreBoundaryMessage },
            { name: 'gsap', message: coreBoundaryMessage },
          ],
          patterns: [
            {
              group: ['react', 'react/*', 'react-dom', 'react-dom/*', 'three', 'three/*', 'howler', 'gsap', 'gsap/*'],
              message: coreBoundaryMessage,
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'window', message: coreBoundaryMessage },
        { name: 'document', message: coreBoundaryMessage },
        { name: 'navigator', message: coreBoundaryMessage },
        { name: 'HTMLElement', message: coreBoundaryMessage },
        { name: 'Element', message: coreBoundaryMessage },
      ],
    },
  },
);