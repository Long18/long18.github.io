import { Copy, Layers2, LayoutGrid, PanelTop } from 'runeicons-react';
import type { MouseEvent } from 'react';

import { WORKS_LAYOUTS, worksHref, type WorksQuery } from './works-query';
import { worksLabel } from './works-labels';
import { PillIcon } from './pill-icon';

export type WorksChip = { slug: string | null; label: string; count: number };

const LAYOUT_ICON = { showcase: PanelTop, grid: LayoutGrid, deck: Copy, cards: Layers2 } as const;

/** Category and layout pills. Each is a real link (works without JavaScript); with JavaScript the page switches in place. */
export function WorksToolbar({
  base,
  locale,
  query,
  chips,
  onPick,
}: {
  base: string;
  locale: 'en' | 'vi';
  query: WorksQuery;
  chips: WorksChip[];
  onPick: (next: WorksQuery, href: string) => void;
}) {
  const link = (next: WorksQuery) => {
    const href = worksHref(base, next);
    return {
      href,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        onPick(next, href);
      },
    };
  };
  return (
    <div className="toolbar">
      <nav className="group ink-card" aria-label={worksLabel(locale, 'category')}>
        {chips.map((chip) => (
          <a
            key={chip.slug ?? 'all'}
            className="pill"
            {...link({ ...query, cat: chip.slug })}
            aria-current={chip.slug === query.cat ? 'page' : undefined}
          >
            <span className="pill__text">{chip.label}</span> <span className="pill__count">{chip.count}</span>
          </a>
        ))}
      </nav>
      <nav className="group ink-card" aria-label={worksLabel(locale, 'layoutGroup')}>
        {WORKS_LAYOUTS.map((layout) => (
          <a
            key={layout}
            className="pill"
            {...link({ ...query, layout })}
            aria-current={layout === query.layout ? 'page' : undefined}
          >
            <PillIcon icon={LAYOUT_ICON[layout]} />{' '}
            <span className="pill__text">{worksLabel(locale, layout)}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
