import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppRoutes } from './app/app-routes';
import './styles/tokens.css';
import './styles/scene-tokens.css';
import './styles/ink.css';
import './styles/fonts.css';
import './styles/base.css';
import './styles/backdrop.css';
import './styles/scene.css';
import './styles/hud-top.css';
import './styles/hud-ruler.css';
import './styles/hud-draw.css';
import './styles/hud-hint.css';
import './styles/hud-dock.css';
import './styles/loader.css';
import './styles/zero-gate.css';
import './styles/zero-title.css';
import './styles/zero-hud.css';
import './styles/zero-dock.css';
import './styles/zero-hold.css';
import './styles/press-start.css';
import './styles/player.css';
import './styles/shipped.css';
import './styles/stack.css';
import './styles/timeline.css';
import './styles/explore-map.css';
import './styles/consent.css';
import './styles/consent-customize.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <AppRoutes />
    </StrictMode>,
  );
}
