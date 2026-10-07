import { ChevronLeft, ChevronRight } from 'runeicons-react';

import { adminText } from '../admin-text';

const PAGE_SIZES = [10, 25, 50] as const;

type ResourceTablePagerProps = {
  resultCount: number;
  page: number;
  pages: number;
  pageSize: number;
  onPage: (p: number) => void;
  onPageSize: (n: number) => void;
};

export function ResourceTablePager({
  resultCount,
  page,
  pages,
  pageSize,
  onPage,
  onPageSize,
}: ResourceTablePagerProps) {
  return (
    <div className="pager">
      <span className="pager__count">{adminText.kit.resultCount(resultCount)}</span>
      <div className="pager__nav">
        <label className="pager__size">
          <span>{adminText.kit.rowsPerPage}</span>
          <select
            className="select"
            value={String(pageSize)}
            onChange={(e) => onPageSize(Number(e.target.value))}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={String(n)}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <span className="pager__page">{adminText.kit.pageOf(page, pages)}</span>
        <div className="pager__buttons">
          <button
            className="btn pager__btn"
            type="button"
            aria-label={adminText.kit.prevPage}
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft />
          </button>
          <button
            className="btn pager__btn"
            type="button"
            aria-label={adminText.kit.nextPage}
            disabled={page >= pages}
            onClick={() => onPage(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
