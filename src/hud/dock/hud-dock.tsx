import { useEffect, useId, useRef, type RefObject } from 'react';

import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { DOCK_MENU_ID, menuButtonAriaExpanded } from './dock-helpers';
import { dockMenuLinks, firstJumpStageId } from './dock-menu-helpers';
import { HudMenu } from './hud-menu';
import { shouldCloseMenuOnEscape } from './menu-keyboard-helpers';

export type HudDockProps = {
  store: EngineStore;
  locale: Locale;
  snapshot: ContentSnapshot;
  narrow: boolean;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onContactOpen: () => void;
  onLocaleChange: (locale: Locale) => void;
  contactTriggerRef: RefObject<HTMLButtonElement | null>;
};

export function HudDock({
  store,
  locale,
  snapshot,
  narrow,
  menuOpen,
  onMenuOpenChange,
  onContactOpen,
  onLocaleChange,
  contactTriggerRef,
}: HudDockProps) {
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const listId = `${DOCK_MENU_ID}-${menuId}`;
  const links = dockMenuLinks(locale, snapshot);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!shouldCloseMenuOnEscape(event.key, menuOpen)) {
        return;
      }
      event.preventDefault();
      onMenuOpenChange(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, onMenuOpenChange]);

  return (
    <div className="flex w-[var(--dock-width)] max-w-full flex-col gap-2 rounded-2xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-2 text-[var(--hud-fg)] shadow-[var(--hud-shadow)]">
      <HudMenu
        locale={locale}
        listId={listId}
        open={menuOpen}
        links={links}
        narrow={narrow}
        onLocaleChange={onLocaleChange}
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center overflow-hidden rounded-full border border-[var(--hud-border)]"
          aria-label={t(locale, 'hud.dock.mark.aria')}
          onClick={() =>
            store.dispatch({ type: 'jumpTo', stageId: firstJumpStageId() })
          }
        >
          <img
            src="/favicon.ico"
            alt=""
            width={28}
            height={28}
            className="h-[calc(var(--hud-control)-6px)] w-[calc(var(--hud-control)-6px)] object-cover"
          />
        </button>
        <button
          ref={contactTriggerRef}
          type="button"
          className="inline-flex min-h-[var(--hud-control)] flex-1 items-center justify-center rounded-full bg-[var(--color-accent)] px-4 font-[family-name:var(--font-ui)] text-[var(--color-on-accent)]"
          onClick={onContactOpen}
        >
          {t(locale, 'hud.dock.cta')}
        </button>
        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)]"
          aria-label={t(locale, 'hud.dock.menu.aria')}
          aria-expanded={menuButtonAriaExpanded(menuOpen)}
          aria-controls={listId}
          onClick={() => onMenuOpenChange(!menuOpen)}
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