import type { ResolvedProject } from '../../content/snapshot/snapshot-types';
import { translate } from '../../i18n/messages';
import { worksLabel } from '../works/works-labels';

type Locale = 'en' | 'vi';

export type ProjectFact = { label: string; value: string; soon?: boolean };
export type ProjectLink = { href: string; label: string; kind: 'store' | 'app-store' | 'site' | 'source' | 'video' };

/** Published projects in the Works order. */
export function publishedProjects(projects: ResolvedProject[]): ResolvedProject[] {
  return projects
    .filter((project) => project.published)
    .sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
}

/** Year shown on cards: the end year, or the start year while the project runs. */
export function projectYear(project: ResolvedProject): string {
  return (project.ended_on ?? project.started_on).slice(0, 4);
}

function month(value: string, locale: Locale): string {
  const [year, m] = value.split('-').map(Number);
  if (!m) return String(year);
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, m - 1, 1)),
  );
}

export function projectTimeline(project: ResolvedProject, locale: Locale): string {
  const start = month(project.started_on, locale);
  const end = project.ended_on ? month(project.ended_on, locale) : worksLabel(locale, 'now');
  return start === end ? start : `${start} ${worksLabel(locale, 'to')} ${end}`;
}

/** Facts panel rows in a fixed order; Role reads Coming soon when empty, other empty rows are left out. */
export function projectFacts(project: ResolvedProject, locale: Locale): ProjectFact[] {
  const team = project.team_note || (project.team_size ? String(project.team_size) : '');
  const rows: ProjectFact[] = [
    project.role
      ? { label: worksLabel(locale, 'role'), value: project.role }
      : { label: worksLabel(locale, 'role'), value: translate(locale, 'hud.dock.comingSoon'), soon: true },
    { label: worksLabel(locale, 'team'), value: team },
    { label: worksLabel(locale, 'timeline'), value: projectTimeline(project, locale) },
    { label: worksLabel(locale, 'engine'), value: project.engine },
    { label: worksLabel(locale, 'technology'), value: project.tech.join(', ') },
    { label: worksLabel(locale, 'result'), value: project.outcome },
  ];
  return rows.filter((row) => row.value);
}

function storeLabel(href: string, locale: Locale): string {
  if (href.includes('play.google.com')) return worksLabel(locale, 'googlePlay');
  if (href.includes('apps.apple.com')) return worksLabel(locale, 'appStore');
  return worksLabel(locale, 'store');
}

export function projectLinks(project: ResolvedProject, locale: Locale): ProjectLink[] {
  const { store, appStore, site, source, video } = project.links;
  return [
    store ? { href: store, label: storeLabel(store, locale), kind: 'store' as const } : null,
    appStore ? { href: appStore, label: storeLabel(appStore, locale), kind: 'app-store' as const } : null,
    site ? { href: site, label: worksLabel(locale, 'site'), kind: 'site' as const } : null,
    source ? { href: source, label: worksLabel(locale, 'source'), kind: 'source' as const } : null,
    video ? { href: video, label: worksLabel(locale, 'video'), kind: 'video' as const } : null,
  ].filter((link): link is ProjectLink => link !== null);
}
