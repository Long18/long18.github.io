import { dispatchPortfolioUiClick } from '../../engine/audio/attach-audio';

import type { ExploreCategoryChip } from './explore-projects';

export type ExploreChipsProps = {
  allLabel: string;
  allCount: number;
  ariaLabel: string;
  chips: ExploreCategoryChip[];
  selectedId: string | 'all';
  onSelect: (id: string | 'all') => void;
};

export function ExploreChips({
  allLabel,
  allCount,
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
        <span>
          {allLabel}{' '}
          <span className="explore-chips__count">{allCount}</span>
        </span>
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
            {chip.label}{' '}
            <span className="explore-chips__count">{chip.count}</span>
          </span>
        </label>
      ))}
    </div>
  );
}