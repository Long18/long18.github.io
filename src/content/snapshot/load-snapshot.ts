import { buildSnapshot, type ContentSnapshot } from './build-snapshot';
import { snapshotFixture } from './fixture';
import type { SnapshotLocale } from './resolve-i18n';

const generatedModules = import.meta.glob<ContentSnapshot>(
  './generated/*.json',
  { eager: true, import: 'default' },
);

export function pickSnapshot(
  generated: Record<string, ContentSnapshot>,
  locale: SnapshotLocale,
): ContentSnapshot {
  const match = generated[`./generated/${locale}.json`];
  if (match !== undefined) {
    // A snapshot written before the explore map existed lacks these fields; the map then uses its defaults.
    return {
      ...match,
      exploreMap: match.exploreMap ?? null,
      explorePins: match.explorePins ?? [],
      progression: match.progression ?? null,
    };
  }
  return buildSnapshot(snapshotFixture, locale);
}
export function loadSnapshot(locale: SnapshotLocale): ContentSnapshot {
  return pickSnapshot(generatedModules, locale);
}
