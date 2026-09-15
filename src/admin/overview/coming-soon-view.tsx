import { Link } from 'react-router';

import { adminText } from '../admin-text';

import type { ComingSoonItem } from './coming-soon';

type ComingSoonViewProps = {
  items: ComingSoonItem[];
};

export function ComingSoonView({ items }: ComingSoonViewProps) {
  const t = adminText.overview;

  return (
    <section className="rounded-lg border border-zinc-800 bg-zinc-900/40">
      <div className="border-b border-zinc-800 px-4 py-3">
        <h2 className="text-base font-semibold text-zinc-100">{t.comingSoonTitle}</h2>
        <p className="mt-0.5 text-xs text-zinc-500">{t.comingSoonSub}</p>
      </div>
      {items.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-zinc-500">{t.comingSoonEmpty}</p>
      ) : (
        <ul className="divide-y divide-zinc-800">
          {items.map((item) => (
            <li key={`${item.table}-${item.id}`} className="flex flex-wrap items-center gap-2 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-100">{item.title}</p>
                <p className="text-xs text-zinc-500">{item.table}</p>
              </div>
              <FieldBadges fields={item.fields} />
              <Link
                to={item.editHref}
                className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
              >
                {t.edit}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FieldBadges({ fields }: { fields: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {fields.map((field) => (
        <span
          key={field}
          className="rounded bg-amber-950/60 px-2 py-0.5 text-xs text-amber-200"
        >
          {field}
        </span>
      ))}
    </div>
  );
}