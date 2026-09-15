import type { ReactNode } from 'react';

import { adminText } from '../admin-text';

type ListDetailLayoutProps = {
  list: ReactNode;
  detail: ReactNode | null;
  onCloseDetail: () => void;
};

export function ListDetailLayout({ list, detail, onCloseDetail }: ListDetailLayoutProps) {
  const hasDetail = detail !== null;

  return (
    <div className="mx-auto max-w-[105rem] px-4 py-4">
      <div
        className={
          hasDetail
            ? 'flex flex-col gap-4 min-[80rem]:flex-row min-[80rem]:items-start'
            : 'flex flex-col'
        }
      >
        <section
          className={
            hasDetail ? 'min-w-0 flex-1 min-[80rem]:max-w-[min(50%,42rem)]' : 'w-full'
          }
        >
          {list}
        </section>
        {hasDetail ? (
          <section className="min-w-0 flex-1 rounded border border-zinc-800 bg-zinc-950/50 p-4 min-[80rem]:sticky min-[80rem]:top-20">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={onCloseDetail}
                className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
              >
                {adminText.kit.closeDetail}
              </button>
            </div>
            {detail}
          </section>
        ) : null}
      </div>
    </div>
  );
}