import { useList } from '@refinedev/core';

import type { AdminResourceName } from './admin-resources';
import { adminText } from './admin-text';
import { SkeletonTable } from './kit/skeleton-table';

type ResourceListPageProps = {
  resource: AdminResourceName;
};

export function ResourceListPage({ resource }: ResourceListPageProps) {
  const { query } = useList({ resource });

  if (query.isLoading) {
    return <SkeletonTable label={adminText.listLoading} columns={4} rows={6} />;
  }

  if (query.isError) {
    return <p className="text-sm text-red-400">{adminText.listError}</p>;
  }

  const rows = query.data?.data ?? [];

  return (
    <div>
      <h1 className="text-2xl font-semibold capitalize">
        {adminText.listTitle(resource.replace('_', ' '))}
      </h1>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-400">{adminText.listEmpty}</p>
      ) : (
        <table className="mt-6 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-left text-zinc-400">
              <th className="py-2 pr-4">{adminText.listIdColumn}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)} className="border-b border-zinc-900">
                <td className="py-2 pr-4 font-mono text-zinc-200">
                  {String(row.id)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}