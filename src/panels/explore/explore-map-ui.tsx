import { useEffect, useState } from 'react';

import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import {
  onExploreHover,
  sendExploreCommand,
} from '../../engine/stages/explore/explore-map-events';
import { dispatchPortfolioUiClick } from '../../engine/audio/attach-audio';

export type ExploreMapUiProps = {
  locale: Locale;
  listMode: boolean;
  projects: ResolvedProject[];
  onToggleList: () => void;
};

export function ExploreMapUi({ locale, listMode, projects, onToggleList }: ExploreMapUiProps) {
  const [label, setLabel] = useState<{ name: string; x: number; y: number } | null>(null);

  useEffect(() => onExploreHover((detail) => {
    if (detail.index === null) {
      setLabel(null);
      return;
    }
    const name = projects[detail.index]?.title ?? '';
    setLabel({ name, x: detail.x, y: detail.y });
  }), [projects]);

  const pad = (command: 'zoom-in' | 'zoom-out' | 'prev' | 'next', name: string) => (
    <button
      type="button"
      className="explore-chips__item"
      aria-label={name}
      onClick={() => {
        dispatchPortfolioUiClick();
        sendExploreCommand({ command });
      }}
    >
      {name}
    </button>
  );

  return (
    <>
      <button
        type="button"
        className="explore-chips__item"
        aria-pressed={listMode}
        onClick={() => {
          dispatchPortfolioUiClick();
          onToggleList();
        }}
      >
        {listMode ? t(locale, 'panels.explore.view.map') : t(locale, 'panels.explore.view.list')}
      </button>
      {!listMode ? (
        <div className="explore-chips" style={{ pointerEvents: 'auto' }}>
          {pad('zoom-in', t(locale, 'panels.explore.pad.zoomIn'))}
          {pad('zoom-out', t(locale, 'panels.explore.pad.zoomOut'))}
          {pad('prev', t(locale, 'panels.explore.deck.prev'))}
          {pad('next', t(locale, 'panels.explore.deck.next'))}
        </div>
      ) : null}
      {label ? (
        <div
          className="explore-map-label"
          style={{
            position: 'fixed',
            left: label.x,
            top: label.y - 28,
            transform: 'translate(-50%, -100%)',
            pointerEvents: 'none',
            zIndex: 'calc(var(--z-content) + 2)',
            fontSize: '0.8125rem',
            padding: '0.25rem 0.5rem',
            background: 'var(--hud-surface)',
            borderRadius: 'var(--radius-pill)',
          }}
          data-shown="true"
        >
          {label.name}
        </div>
      ) : null}
    </>
  );
}