import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import type { I18nKey } from '../../i18n';
import { formatPlainDateRange } from '../about-format-dates';

export type FactEntry = {
  labelKey: I18nKey;
  value: string;
  optional: boolean;
};

function teamValue(project: ResolvedProject): string {
  const size =
    project.team_size === null ? '' : String(project.team_size);
  const note = project.team_note.trim();
  if (size && note) {
    return `${size}: ${note}`;
  }
  return size || note;
}

function headlineMetricValue(project: ResolvedProject): string {
  const outcome = project.outcome.trim();
  if (outcome) {
    const dates = project.metrics.downloads.sources
      .map((s) => s.as_of?.trim())
      .filter((d): d is string => Boolean(d));
    const asOf = dates[0];
    if (asOf) {
      return `${outcome}, ${asOf}`;
    }
    return outcome;
  }
  const live = project.metrics.downloads.sources
    .map((s) => {
      const val = String(s.value);
      return val ? `${val}` : '';
    })
    .filter(Boolean)
    .join(' · ');
  return live;
}

export function buildFactEntries(
  locale: Locale,
  project: ResolvedProject,
): FactEntry[] {
  const entries: FactEntry[] = [];

  entries.push({
    labelKey: 'plain.project.facts.role',
    value: project.role,
    optional: true,
  });

  const team = teamValue(project);
  if (project.team_size !== null || team) {
    entries.push({
      labelKey: 'plain.project.facts.team',
      value: team,
      optional: true,
    });
  }

  entries.push({
    labelKey: 'plain.project.facts.timeline',
    value: formatPlainDateRange(locale, project.started_on, project.ended_on),
    optional: false,
  });

  entries.push({
    labelKey: 'plain.project.facts.engine',
    value: project.engine,
    optional: false,
  });

  if (project.tech.length > 0) {
    entries.push({
      labelKey: 'plain.project.facts.technology',
      value: project.tech.join(' · '),
      optional: false,
    });
  }

  const metric = headlineMetricValue(project);
  if (metric.trim()) {
    entries.push({
      labelKey: 'plain.project.facts.result',
      value: metric,
      optional: true,
    });
  }

  return entries;
}