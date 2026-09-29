import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export type WorksResultCountProps = {
  locale: Locale;
  count: number;
};

export function WorksResultCount({ locale, count }: WorksResultCountProps) {
  const key =
    count === 1 ? 'plain.works.count.one' : 'plain.works.count.other';
  const template = t(locale, key);
  return (
    <p className="works-count mt-4 text-sm text-[var(--hud-fg-muted)]" aria-live="polite">
      {template.replace('{count}', String(count))}
    </p>
  );
}