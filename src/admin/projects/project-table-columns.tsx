import { Link } from 'react-router';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { CategoryRow, ProjectMediaRow, ProjectRow } from '../../content/schema';
import { emptyFields } from '../overview/coming-soon';
import type { TableColumn } from '../kit/resource-table';

import { categoryLabel, projectListYear } from './projects-helpers';
import { projectsText } from './projects-text';

const two = (n: number) => String(n).padStart(2, '0');

function coverAddress(row: ProjectMediaRow): string | null {
  if (row.kind === 'video') return row.poster_path;
  return row.path ?? row.url;
}

/** Lowest-sort cover image for each project. */
export function coverByProject(rows: ProjectMediaRow[]): Map<string, string> {
  const covers = new Map<string, string>();
  const rank = new Map<string, number>();
  for (const row of rows) {
    if (row.slot !== 'cover') continue;
    const src = coverAddress(row);
    if (!src) continue;
    const previous = rank.get(row.project_id);
    if (previous !== undefined && previous <= row.sort) continue;
    rank.set(row.project_id, row.sort);
    covers.set(row.project_id, src);
  }
  return covers;
}

export function buildProjectColumns(
  categories: CategoryRow[],
  covers: Map<string, string> = new Map(),
  featuredRanks: Map<string, number> = new Map(),
  onProjectOpen?: (id: string) => void,
): TableColumn<ProjectRow>[] {
  return [
    {
      id: 'sort',
      label: projectsText.columns.sort,
      className: 'num',
      getValue: (r) => String(r.sort),
      render: (r) => two(r.sort),
    },
    {
      id: 'cover',
      label: projectsText.columns.cover,
      className: 'thumb',
      getValue: (r) => covers.get(r.id) ?? '',
      sortable: false,
      render: (r) => {
        const src = covers.get(r.id);
        return src ? (
          <MediaLoadReveal seed={r.id}>
            <img src={src} alt="" loading="lazy" />
          </MediaLoadReveal>
        ) : (
          <span className="thumb__soon">{projectsText.columns.comingSoon}</span>
        );
      },
    },
    {
      id: 'title',
      label: projectsText.columns.project,
      getValue: (r) => r.title,
      render: (r) =>
        onProjectOpen ? (
          <Link className="project-link" to={`/admin/projects/${r.id}`} onClick={(e) => e.stopPropagation()}>
            <b>{r.title}</b>
          </Link>
        ) : (
          <b>{r.title}</b>
        ),
    },
    {
      id: 'category',
      label: projectsText.columns.category,
      getValue: (r) => categoryLabel(categories, r.category_id),
    },
    {
      id: 'year',
      label: projectsText.columns.year,
      className: 'num',
      getValue: (r) => projectListYear(r),
      render: (r) => projectListYear(r),
    },
    {
      id: 'featured',
      label: projectsText.columns.featured,
      getValue: (r) => (featuredRanks.has(r.id) ? `★ ${featuredRanks.get(r.id)}` : ''),
      sortable: false,
      render: (r) => {
        const n = featuredRanks.get(r.id);
        return n ? `★ ${n}` : null;
      },
    },
    {
      id: 'published',
      label: projectsText.columns.status,
      getValue: (r) => (r.published ? projectsText.statusPublished : projectsText.statusDraft),
      sortable: false,
      render: (r) =>
        r.published ? (
          <span className="badge badge--live">{projectsText.statusPublished}</span>
        ) : (
          <span className="badge">{projectsText.statusDraft}</span>
        ),
    },
    {
      id: 'comingSoon',
      label: projectsText.columns.comingSoon,
      getValue: (r) => String(emptyFields('project', r).length),
      sortable: false,
      render: (r) => {
        const n = emptyFields('project', r).length;
        return n > 0 ? <span className="badge badge--soon">{n}</span> : <span className="muted">—</span>;
      },
    },
  ];
}

export function buildCategoryColumns(
  publishedCounts: Map<string, number>,
): TableColumn<CategoryRow>[] {
  return [
    {
      id: 'label',
      label: projectsText.columns.label,
      getValue: (r) => r.label.en,
      render: (r) => <b>{r.label.en}</b>,
    },
    {
      id: 'slug',
      label: projectsText.columns.slug,
      getValue: (r) => r.slug,
      render: (r) => <code>{r.slug}</code>,
    },
    {
      id: 'projectCount',
      label: projectsText.columns.projectCount,
      className: 'num',
      getValue: (r) => String(publishedCounts.get(r.id) ?? 0),
      sortable: false,
    },
    {
      id: 'published',
      label: projectsText.columns.status,
      getValue: (r) => (r.published ? projectsText.statusPublished : projectsText.statusDraft),
      sortable: false,
      render: (r) =>
        r.published ? (
          <span className="badge badge--live">{projectsText.statusPublished}</span>
        ) : (
          <span className="badge">{projectsText.noChip}</span>
        ),
    },
  ];
}
