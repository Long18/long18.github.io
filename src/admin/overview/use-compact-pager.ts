import { useMemo, useState } from 'react';

export function useCompactPager<T>(items: T[], pageSize: number) {
  const pages = Math.max(1, Math.ceil(items.length / pageSize) || 1);
  const [page, setPage] = useState(1);
  const safePage = Math.min(page, pages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  return {
    page: safePage,
    pages,
    pageItems,
    setPage,
    empty: items.length === 0,
  };
}