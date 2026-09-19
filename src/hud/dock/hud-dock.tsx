import { useId, useState } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { DOCK_MENU_ID, menuButtonAriaExpanded } from './dock-helpers';

const DOCK_MENU_LINKS = [
  { key: 'hud.dock.menu.about' as const, href: '#' },
  { key: 'hud.dock.menu.projects' as const, href: '#' },
  { key: 'hud.dock.menu.resume' as const, href: '#' },
  { key: 'hud.dock.menu.earlierVersions' as const, href: '#' },
] as const;

export type HudDockProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudDock({ locale }: HudDockProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const listId = `${DOCK_MENU_ID}-${menuId}`;

  return (
    <div className="flex w-[var(--dock-width)] max-w-full flex-col gap-2 rounded-2xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-2 text-[var(--hud-fg)] shadow-[var(--hud-shadow)]">
      <ul
        id={listId}
        className={menuOpen ? 'flex flex-col gap-1' : 'hidden'}
        hidden={!menuOpen}
      >
        {DOCK_MENU_LINKS.map(({ key, href }) => (
          <li key={key}>
            <a
              href={href}
              className="flex min-h-[var(--hud-control)] items-center px-3"
            >
              {t(locale, key)}
            </a>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2">
        <a
          href="#"
          className="inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center overflow-hidden rounded-full border border-[var(--hud-border)]"
          aria-label={t(locale, 'hud.dock.mark.aria')}
        >
          <img
            src="/favicon.ico"
            alt=""
            width={28}
            height={28}
            className="h-[calc(var(--hud-control)-6px)] w-[calc(var(--hud-control)-6px)] object-cover"
          />
        </a>
        <a
          href="#contact"
          className="inline-flex min-h-[var(--hud-control)] flex-1 items-center justify-center rounded-full bg-[var(--color-accent)] px-4 font-[family-name:var(--font-ui)] text-[var(--color-on-accent)]"
        >
          {t(locale, 'hud.dock.cta')}
        </a>
        <button
          type="button"
          className="inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)]"
          aria-label={t(locale, 'hud.dock.menu.aria')}
          aria-expanded={menuButtonAriaExpanded(menuOpen)}
          aria-controls={listId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg
            width="18"
            height="12"
            viewBox="0 0 18 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 3h14M2 9h14" />
          </svg>
        </button>
      </div>
    </div>
  );
}