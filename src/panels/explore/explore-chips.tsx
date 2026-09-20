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
  return (
    <div className="explore-chips" role="radiogroup" aria-label={ariaLabel}>
      <label className="explore-chips__item">
        <input
          type="radio"
          name="explore-category"
          checked={selectedId === 'all'}
          onChange={() => onSelect('all')}
        />
        <span>{allLabel}</span>
      </label>
      {chips.map((chip) => (
        <label key={chip.id} className="explore-chips__item">
          <input
            type="radio"
            name="explore-category"
            checked={selectedId === chip.id}
            onChange={() => onSelect(chip.id)}
          />
          <span>
            {chip.label} ({chip.count})
          </span>
        </label>
      ))}
    </div>
  );
}