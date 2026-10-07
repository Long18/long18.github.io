import { Link } from 'react-router';

import type { OverviewCounts } from './overview-counts';
import { projectsTrend } from './overview-counts';
import { overviewText } from './overview-text';

type OverviewCountsViewProps = {
  counts: OverviewCounts;
};

export function OverviewCountsView({ counts }: OverviewCountsViewProps) {
  const projectTrend = projectsTrend(counts.projectsPublished, counts.projectsTotal);

  type MetricCard = {
    label: string;
    value: string;
    href: string;
    icon: string;
    trend?: string;
    trendClass?: string;
  };

  const cards: MetricCard[] = [
    {
      label: overviewText.counts.projects,
      value: String(counts.projectsTotal),
      trend: projectTrend.text,
      trendClass: projectTrend.tone === 'up' ? 'trend trend--up' : 'trend trend--down',
      href: '/admin/projects',
      icon: '▤',
    },
    {
      label: overviewText.counts.featured,
      value: String(counts.featuredOnStage2),
      href: '/admin/projects',
      icon: '★',
    },
    {
      label: overviewText.counts.categories,
      value: String(counts.categories),
      href: '/admin/projects?tab=categories',
      icon: '◇',
    },
    {
      label: overviewText.counts.comingSoonFields,
      value: String(counts.comingSoonFields),
      trend: overviewText.trends.records(counts.comingSoonRecords),
      trendClass: 'trend trend--down',
      href: '/admin/projects',
      icon: '…',
    },
    {
      label: overviewText.counts.missingVi,
      value: String(counts.missingVietnamese),
      trend: overviewText.trends.fields,
      trendClass: 'trend trend--down',
      href: '/admin/story?tab=site-text',
      icon: 'VI',
    },
  ];

  return (
    <div className="metrics" aria-label={overviewText.contentHeading}>
      {cards.map(({ label, value, href, icon, trend, trendClass }) => (
        <Link key={label} to={href} className="card metric">
          <span className="metric__icon" aria-hidden>
            {icon}
          </span>
          <span className="metric__label">{label}</span>
          <span className="metric__value">
            {value}
            {trend ? <span className={trendClass}>{trend}</span> : null}
          </span>
        </Link>
      ))}
    </div>
  );
}