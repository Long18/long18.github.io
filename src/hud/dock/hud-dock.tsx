import { useEffect, useId, useRef, type RefObject } from 'react';
import { Menu } from 'runeicons-react/icons/Menu';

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
    <div className="hud-dock flex max-w-full flex-col border border-[var(--hud-border)] bg-[var(--hud-surface)] text-[var(--hud-fg)] shadow-[var(--hud-shadow)] backdrop-blur-[var(--hud-blur)]">
      <HudMenu
        locale={locale}
        listId={listId}
        open={menuOpen}
        links={links}
        narrow={narrow}
        onLocaleChange={onLocaleChange}
      />
      <div className="hud-dock__row">
        <button
          type="button"
          className="hud-dock__mark inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center"
          aria-label={t(locale, 'hud.dock.mark.aria')}
          onClick={() =>
            store.dispatch({ type: 'jumpTo', stageId: firstJumpStageId() })
          }
        >
          L
        </button>
        <button
          ref={contactTriggerRef}
          type="button"
          className="hud-dock__cta inline-flex min-h-[var(--hud-control)] items-center justify-center px-4 font-[family-name:var(--font-ui)]"
          onClick={onContactOpen}
        >
          {t(locale, 'hud.dock.cta')}
        </button>
        <button
          ref={menuButtonRef}
          type="button"
          className="hud-dock__menu-button inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)]"
          aria-label={t(locale, 'hud.dock.menu.aria')}
          aria-expanded={menuButtonAriaExpanded(menuOpen)}
          aria-controls={listId}
          onClick={() => onMenuOpenChange(!menuOpen)}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}