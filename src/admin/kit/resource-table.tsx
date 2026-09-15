import { useMemo, useState } from 'react';

import { adminText } from '../admin-text';
import {
  filterRows,
  nextSort,
  pageRows,
  sortRows,
  totalPages,
  type ColumnSort,
  type TableColumn,
} from './resource-table-state';

export type { TableColumn, ColumnSort };

const PAGE_SIZES = [10, 25, 50] as const;

type ResourceTableProps<T extends { id: string }> = {
  rows: T[];
  columns: TableColumn<T>[];
  onSelect: (id: string) => void;
  searchPlaceholder?: string;
};

export function ResourceTable<T extends { id: string }>({
  rows,
  columns,
  onSelect,
  searchPlaceholder = adminText.kit.searchPlaceholder,
}: ResourceTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<ColumnSort>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const filtered = useMemo(
    () => sortRows(filterRows(rows, search, columns), sort, columns),
    [rows, search, sort, columns],
  );
  const paged = useMemo(() => pageRows(filtered, page, pageSize), [filtered, page, pageSize]);
  const pages = totalPages(filtered.length, pageSize);

  const onSort = (columnId: string) => {
    setSort((s) => nextSort(s, columnId));
    setPage(1);
  };

  const sortIndicator = (columnId: string) => {
    if (!sort || sort.columnId !== columnId) return '';
    return sort.direction === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder={searchPlaceholder}
        className="w-full max-w-sm rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
      />
      <div className="overflow-x-auto rounded border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900/80 text-zinc-400">
            <tr>
              {columns.map((col) => (
                <th key={col.id} className="px-3 py-2 font-medium">
                  {col.sortable !== false ? (
                    <button
                      type="button"
                      className="hover:text-zinc-100"
                      onClick={() => onSort(col.id)}
                    >
                      {col.label ?? col.id}
                      {sortIndicator(col.id)}
                    </button>
                  ) : (
                    (col.label ?? col.id)
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-zinc-500">
                  {adminText.kit.nothingMatches}
                </td>
              </tr>
            ) : (
              paged.map((row) => (
                <tr
                  key={row.id}
                  className="cursor-pointer border-t border-zinc-800/80 hover:bg-zinc-900/60"
                  onClick={() => onSelect(row.id)}
                >
                  {columns.map((col) => (
                    <td key={col.id} className="px-3 py-2 text-zinc-200">
                      {col.getValue(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <TablePager
        resultCount={filtered.length}
        page={Math.min(page, pages)}
        pages={pages}
        pageSize={pageSize}
        onPage={setPage}
        onPageSize={(n) => {
          setPageSize(n);
          setPage(1);
        }}
      />
    </div>
  );
}

function TablePager({
  resultCount,
  page,
  pages,
  pageSize,
  onPage,
  onPageSize,
}: {
  resultCount: number;
  page: number;
  pages: number;
  pageSize: number;
  onPage: (p: number) => void;
  onPageSize: (n: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-400">
      <span>{adminText.kit.resultCount(resultCount)}</span>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          <span>{adminText.kit.rowsPerPage}</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSize(Number(e.target.value))}
            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-zinc-200"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <span>{adminText.kit.pageOf(page, pages)}</span>
        <div className="flex gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
            className="rounded border border-zinc-700 px-2 py-1 hover:bg-zinc-800 disabled:opacity-40"
          >
            {adminText.kit.prevPage}
          </button>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => onPage(page + 1)}
            className="rounded border border-zinc-700 px-2 py-1 hover:bg-zinc-800 disabled:opacity-40"
          >
            {adminText.kit.nextPage}
          </button>
        </div>
      </div>
    </div>
  );
}