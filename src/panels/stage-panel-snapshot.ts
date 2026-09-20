import {
  buildSnapshot,
  type ContentSnapshot,
} from '../content/snapshot/build-snapshot';
import { snapshotFixture } from '../content/snapshot/fixture';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { SnapshotLocale } from '../content/snapshot/resolve-i18n';

function hasStageSiteText(siteText: Record<string, string>): boolean {
  return Object.keys(siteText).some((key) => key.startsWith('stage.'));
}

export function loadPanelSnapshot(locale: SnapshotLocale): ContentSnapshot {
  const snapshot = loadSnapshot(locale);
  if (hasStageSiteText(snapshot.siteText)) {
    return snapshot;
  }
  const fixture = buildSnapshot(snapshotFixture, locale);
  return {
    ...snapshot,
    siteText: { ...snapshot.siteText, ...fixture.siteText },
    stageContent: [...snapshot.stageContent, ...fixture.stageContent].sort(
      (a, b) => a.sort - b.sort,
    ),
  };
}