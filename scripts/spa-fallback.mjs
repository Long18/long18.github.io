import { copyFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const indexHtml = join(root, 'dist', 'index.html');
const notFoundHtml = join(root, 'dist', '404.html');

copyFileSync(indexHtml, notFoundHtml);
console.log('spa-fallback: dist/404.html ← dist/index.html');