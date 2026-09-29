import { Grid2x2 } from 'runeicons-react/icons/Grid2x2';
import { Layers2 } from 'runeicons-react/icons/Layers2';
import { LayoutGrid } from 'runeicons-react/icons/LayoutGrid';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';

import type { WorksCategoryChip } from './works-data';
import type { WorksIndexState, WorksLayout } from './works-query';
import { worksIndexHref } from './works-query';

export type WorksToolbarProps = {
  locale: Locale;
  state: WorksIndexState;
  chips: WorksCategoryChip[];
};

const layoutIcons: Record<WorksLayout, typeof LayoutGrid> = {
  showcase: LayoutGrid,
  grid: Grid2x2,
  deck: Layers2,
};

const layouts: WorksLayout[] = ['showcase', 'grid', 'deck'];

const chipLinkClass =
  'works-toolbar__chip inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--hud-border)] bg-[var(--hud-surface)] px-3 py-2 text-sm aria-[current=true]:border-[var(--color-accent)] aria-[current=true]:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export function WorksToolbar({ locale, state, chips }: WorksToolbarProps) {
  return (
    <div className="works-toolbar mt-8 flex flex-col gap-4">
      <div role="radiogroup" aria-label={t(locale, 'plain.works.filter.aria')}>
        <ul className="flex flex-wrap gap-2">
          <li>
            <a
              href={worksIndexHref(locale, { ...state, categorySlug: 'all' })}
              role="radio"
              aria-checked={state.categorySlug === 'all'}
              aria-current={state.categorySlug === 'all' ? 'true' : undefined}
              className={chipLinkClass}
            >
              <span className="works-toolbar__chip-label">
                {t(locale, 'plain.works.filter.all')}
              </span>
              <span className="works-toolbar__chip-count" aria-hidden="true">
                ({chips.reduce((sum, c) => sum + c.count, 0)})
              </span>
            </a>
          </li>
          {chips.map((chip) => (
            <li key={chip.slug}>
              <a
                href={worksIndexHref(locale, { ...state, categorySlug: chip.slug })}
                role="radio"
                aria-checked={state.categorySlug === chip.slug}
                aria-current={state.categorySlug === chip.slug ? 'true' : undefined}
                className={chipLinkClass}
              >
                <span className="works-toolbar__chip-label">{chip.label}</span>
                <span className="works-toolbar__chip-count">({chip.count})</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div role="radiogroup" aria-label={t(locale, 'plain.works.layout.aria')}>
        <ul className="flex flex-wrap gap-2">
          {layouts.map((layout) => {
            const Icon = layoutIcons[layout];
            const label = t(
              locale,
              `plain.works.layout.${layout}` as
                | 'plain.works.layout.showcase'
                | 'plain.works.layout.grid'
                | 'plain.works.layout.deck',
            );
            return (
              <li key={layout}>
                <a
                  href={worksIndexHref(locale, { ...state, layout, deckIndex: 0 })}
                  role="radio"
                  aria-checked={state.layout === layout}
                  aria-current={state.layout === layout ? 'true' : undefined}
                  className={`${chipLinkClass} works-toolbar__layout`}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="works-toolbar__chip-label">{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}