import { useMemo, useState } from 'react';

import { Input } from '../../components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';

import { adminText } from '../admin-text';
import { useIsMobileAdmin } from '../hooks/use-is-mobile-admin';
import {
  filterRows,
  nextSort,
  pageRows,
  sortRows,
  totalPages,
  type ColumnSort,
  type TableColumn,
} from './resource-table-state';
import { ResourceTablePager } from './resource-table-pager';

export type { TableColumn, ColumnSort };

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
  const isMobile = useIsMobileAdmin();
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
  const safePage = Math.min(page, pages);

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
      <Input
        type="search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder={searchPlaceholder}
        className="max-w-sm"
      />
      {isMobile ? (
        <ul className="space-y-2">
          {paged.length === 0 ? (
            <li className="text-muted-foreground py-6 text-center text-sm">
              {adminText.kit.nothingMatches}
            </li>
          ) : (
            paged.map((row) => (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => onSelect(row.id)}
                  className="bg-card w-full rounded-lg border p-3 text-left text-sm"
                >
                  {columns.map((col) => (
                    <div key={col.id} className="flex justify-between gap-2 py-0.5">
                      <span className="text-muted-foreground">{col.label ?? col.id}</span>
                      <span>{col.getValue(row)}</span>
                    </div>
                  ))}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.id}>
                  {col.sortable !== false ? (
                    <button type="button" className="hover:text-foreground" onClick={() => onSort(col.id)}>
                      {col.label ?? col.id}
                      {sortIndicator(col.id)}
                    </button>
                  ) : (
                    (col.label ?? col.id)
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paged.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center">
                  {adminText.kit.nothingMatches}
                </TableCell>
              </TableRow>
            ) : (
              paged.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  onClick={() => onSelect(row.id)}
                >
                  {columns.map((col) => (
                    <TableCell key={col.id}>{col.getValue(row)}</TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
      <ResourceTablePager
        resultCount={filtered.length}
        page={safePage}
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