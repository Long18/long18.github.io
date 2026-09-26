import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { DockMenuLink } from './dock-menu-helpers';
import { HudLanguage } from './hud-language';

export type HudMenuProps = {
  locale: Locale;
  listId: string;
  open: boolean;
  links: readonly DockMenuLink[];
  narrow: boolean;
  onLocaleChange: (locale: Locale) => void;
};

export function HudMenu({
  locale,
  listId,
  open,
  links,
  narrow,
  onLocaleChange,
}: HudMenuProps) {
  return (
    <ul
      id={listId}
      className={open ? 'flex flex-col gap-1' : 'hidden'}
      hidden={!open}
    >
      {links.map(({ key, href }) => (
        <li key={key}>
          <a
            href={href}
            className="flex min-h-[var(--hud-control)] items-center px-3"
          >
            {t(locale, key)}
          </a>
        </li>
      ))}
      {narrow ? (
        <li>
          <HudLanguage locale={locale} onChange={onLocaleChange} />
        </li>
      ) : null}
    </ul>
  );
}