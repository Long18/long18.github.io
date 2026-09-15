import { Link } from 'react-router';

import { adminText } from '../admin-text';

import type { OverviewCounts } from './overview-counts';

type OverviewCountsViewProps = {
  counts: OverviewCounts;
};

export function OverviewCountsView({ counts }: OverviewCountsViewProps) {
  const t = adminText.overview;
  const cards = [
    {
      label: t.counts.projects,
      value: t.projectsValue(counts.projectsPublished, counts.projectsTotal),
      href: '/admin/projects',
    },
    {
      label: t.counts.categories,
      value: String(counts.categories),
      href: '/admin/projects?tab=categories',
    },
    {
      label: t.counts.experience,
      value: String(counts.experience),
      href: '/admin/about?tab=experience',
    },
    {
      label: t.counts.skills,
      value: String(counts.skills),
      href: '/admin/about?tab=skills',
    },
    {
      label: t.counts.siteText,
      value: String(counts.siteTextKeys),
      href: '/admin/story?tab=site-text',
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <Link
          key={card.label}
          to={card.href}
          className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 hover:border-zinc-600"
        >
          <p className="text-xs text-zinc-400">{card.label}</p>
          <p className="mt-1 text-2xl font-semibold text-zinc-100">{card.value}</p>
        </Link>
      ))}
    </div>
  );
}