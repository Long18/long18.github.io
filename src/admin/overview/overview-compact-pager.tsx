import { overviewText } from './overview-text';

type OverviewCompactPagerProps = {
  page: number;
  pages: number;
  onPage: (page: number) => void;
};

export function OverviewCompactPager({ page, pages, onPage }: OverviewCompactPagerProps) {
  if (pages <= 1) return null;

  return (
    <div className="pager" data-compact>
      <span className="pager__page">{overviewText.pagerPage(page, pages)}</span>
      <span className="pager__buttons">
        <button
          className="btn pager__btn"
          type="button"
          aria-label={overviewText.pagerPrev}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <span aria-hidden>←</span>
        </button>
        <button
          className="btn pager__btn"
          type="button"
          aria-label={overviewText.pagerNext}
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          <span aria-hidden>→</span>
        </button>
      </span>
    </div>
  );
}