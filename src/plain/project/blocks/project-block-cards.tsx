import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import { isStatItem, resolveCardItem } from '../project-block-item-text';

export type ProjectBlockCardsProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
};

function cardsColumnClass(count: number): string {
  if (count <= 2) return 'project-page__cards--2';
  if (count === 3) return 'project-page__cards--3';
  return 'project-page__cards--4';
}

export function ProjectBlockCards({ locale, block }: ProjectBlockCardsProps) {
  const cards = block.items.filter((item) => !isStatItem(item)).map((item) =>
    resolveCardItem(
      item as Extract<typeof item, { title: unknown }>,
      locale,
    ),
  );
  if (cards.length === 0) {
    return null;
  }
  return (
    <ul className={`project-page__cards ${cardsColumnClass(cards.length)}`}>
      {cards.map((card, index) => (
        <li key={index} className="project-page__card">
          <p className="project-page__card-title">{card.title}</p>
          <p className="project-page__card-text">
            <PlainOptionalText locale={locale} value={card.text} />
          </p>
        </li>
      ))}
    </ul>
  );
}