import { dispatchPortfolioUiClick } from '../../engine/audio/attach-audio';

import type { ExploreCategoryChip } from './explore-projects';

export type ExploreChipsProps = {
  allLabel: string;
  ariaLabel: string;
  chips: ExploreCategoryChip[];
  selectedId: string | 'all';
  onSelect: (id: string | 'all') => void;
};

export function ExploreChips({
  allLabel,
  ariaLabel,
  chips,
  selectedId,
  onSelect,
}: ExploreChipsProps) {
  const select = (id: string | 'all') => {
    dispatchPortfolioUiClick();
    onSelect(id);
  };

  return (
    <div className="explore-chips" role="radiogroup" aria-label={ariaLabel}>
      <label className="explore-chips__item">
        <input
          type="radio"
          name="explore-category"
          checked={selectedId === 'all'}
          onChange={() => select('all')}
        />
        <span>{allLabel}</span>
      </label>
      {chips.map((chip) => (
        <label key={chip.id} className="explore-chips__item">
          <input
            type="radio"
            name="explore-category"
            checked={selectedId === chip.id}
            onChange={() => select(chip.id)}
          />
          <span>
            {chip.label} ({chip.count})
          </span>
        </label>
      ))}
    </div>
  );
}