import { kitText } from './kit-text';
import type { ColumnSort } from './resource-table-state';

type ResourceTableSortButtonProps = {
  label: string;
  columnId: string;
  sort: ColumnSort;
  onSort: (columnId: string) => void;
  disabled?: boolean;
};

function sortMark(sort: ColumnSort, columnId: string): string {
  if (sort?.columnId !== columnId) return '↕';
  return sort.direction === 'asc' ? '↑' : '↓';
}

export function ResourceTableSortButton({
  label,
  columnId,
  sort,
  onSort,
  disabled,
}: ResourceTableSortButtonProps) {
  return (
    <button
      type="button"
      className="th-sort"
      disabled={disabled}
      aria-label={kitText.sortColumn(label)}
      onClick={() => onSort(columnId)}
    >
      {label}
      <span className="th-sort__icon" aria-hidden>
        {sortMark(sort, columnId)}
      </span>
    </button>
  );
}