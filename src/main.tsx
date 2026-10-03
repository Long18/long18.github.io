import './styles/base.css';

import { initAnalytics } from './analytics/track-init';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';

import { App } from './app';
import { chooseMode, nextStoredChoice } from './plain/mode/choose-mode';
import { enhancePlainPage } from './plain/enhance-plain-page';
import { readStoredMode, writeStoredMode } from './plain/mode/mode-storage';

const AdminApp = lazy(() => import('./admin/admin-app'));

function detectWebgl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return canvas.getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function isPlainHomePath(pathname: string): boolean {
  return pathname === '/' || pathname === '/vi' || pathname === '/vi/';
}

function ensureFirstPaintBackdrop(): void {
  if (document.getElementById('fp-backdrop')) {
    return;
  }
  const backdrop = document.createElement('div');
  backdrop.id = 'fp-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.innerHTML =
    '<div id="fp-backdrop__gradient"></div><div id="fp-backdrop__counter">00</div>';
  document.body.prepend(backdrop);
}

initAnalytics();

const root = document.getElementById('root');
if (root) {
  const pathname = window.location.pathname;
  const plainHome = isPlainHomePath(pathname);
  const plainOnly =
    root.hasAttribute('data-plain') &&
    !plainHome &&
    !pathname.startsWith('/admin');

  let mountExperience = !plainOnly;
  if (plainHome) {
    const query = new URLSearchParams(window.location.search);
    const stored = readStoredMode();
    if (query.has('plain') || query.has('experience')) {
      writeStoredMode(nextStoredChoice(query, stored)!);
    }
    const mode = chooseMode({
      webgl: detectWebgl(),
      reducedMotion: prefersReducedMotion(),
      stored: readStoredMode(),
      query,
    });
    if (mode === 'plain') {
      mountExperience = false;
    }
  }

  if (!mountExperience) {
    document.getElementById('fp-backdrop')?.remove();
    enhancePlainPage(document);
  }

  if (mountExperience) {
    ensureFirstPaintBackdrop();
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
        <BrowserRouter>
          <Routes>
            <Route
              path="/admin/*"
              element={
                <Suspense
                  fallback={
                    <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
                      Loading admin…
                    </div>
                  }
                >
                  <AdminApp />
                </Suspense>
              }
            />
            <Route path="/*" element={<App />} />
          </Routes>
        </BrowserRouter>
      </StrictMode>,
    );
  }
}