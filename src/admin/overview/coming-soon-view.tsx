import { overviewText } from './overview-text';
import { ComingSoonRow } from './coming-soon-row';
import type { ComingSoonItem } from './coming-soon';
import { OverviewCompactPager } from './overview-compact-pager';
import { useCompactPager } from './use-compact-pager';

const PAGE_SIZE = 6;

type ComingSoonViewProps = {
  items: ComingSoonItem[];
};

export function ComingSoonView({ items }: ComingSoonViewProps) {
  const { page, pages, pageItems, setPage, empty } = useCompactPager(items, PAGE_SIZE);

  return (
    <section className="card activity">
      <div className="card__head">
        <div>
          <h2>{overviewText.comingSoonTitle}</h2>
          <p className="muted card__sub">{overviewText.comingSoonSub}</p>
        </div>
      </div>
      {empty ? (
        <p className="card__body muted">{overviewText.comingSoonEmpty}</p>
      ) : (
        <table className="table activity__list">
          <tbody>
            {pageItems.map((item) => (
              <ComingSoonRow key={`${item.table}-${item.id}`} item={item} />
            ))}
          </tbody>
        </table>
      )}
      {empty ? null : (
        <OverviewCompactPager page={page} pages={pages} onPage={setPage} />
      )}
    </section>
  );
}