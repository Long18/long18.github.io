import './styles/base.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './app';

const root = document.getElementById('root');
if (root) {
  document.documentElement.style.height = '100%';
  document.body.style.margin = '0';
  document.body.style.height = '100%';
  root.style.height = '100%';

  const style = document.createElement('style');
  style.textContent = [
    '.app-shell{position:relative;width:100%;height:100%;}',
    '.scene-canvas{display:block;width:100%;height:100%;}',
    '.hud{position:absolute;inset:0;pointer-events:none;}',
  ].join('');
  document.head.append(style);

  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}