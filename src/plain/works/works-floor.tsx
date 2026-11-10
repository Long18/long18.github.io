import { useMemo } from 'react';

import { CardFloor } from '../../components/cards/card-floor';
import { cardFromProject } from '../../components/cards/card-from-project';
import { cardLabels } from '../../components/cards/card-labels';
import type { WorksItem, WorksText } from './works-item';

/**
 * Cards layout of the Works index: the shared card floor in a framed box. "Open the project" is a plain project link,
 * so `useProjectFlight` flies the opened card's picture (`data-cover`) to the project's hero like every other card.
 */
export function WorksFloor({
  items,
  text,
  locale,
  label,
  mark,
  categoryOrder,
}: {
  items: WorksItem[];
  text: WorksText;
  locale: 'en' | 'vi';
  label: string;
  mark: string;
  categoryOrder: string[];
}) {
  const cards = useMemo(
    () =>
      items.map((item) =>
        cardFromProject(item.project, { href: item.href, category: item.category, categorySlug: item.categorySlug, year: item.year, role: item.role }),
      ),
    [items],
  );
  const labels = useMemo(() => cardLabels(locale, text.action), [locale, text.action]);
  return (
    <CardFloor
      items={cards}
      labels={labels}
      label={label}
      mark={mark}
      categoryOrder={categoryOrder}
      fit="frame"
    />
  );
}
