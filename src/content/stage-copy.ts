import type { ContentSnapshot } from './snapshot/build-snapshot';
import type { SnapshotLocale } from './snapshot/resolve-i18n';

const stageKeyPrefix = (stageId: string) => `stage.${stageId}.`;

export type StageRef = {
  ref_table: string;
  ref_id: string;
};

export function stageCopy(
  snapshot: ContentSnapshot,
  locale: SnapshotLocale,
  stageId: string,
): Record<string, string> {
  if (snapshot.locale !== locale) {
    throw new Error(
      `Snapshot locale ${snapshot.locale} does not match requested ${locale}`,
    );
  }
  const prefix = stageKeyPrefix(stageId);
  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(snapshot.siteText)) {
    if (key.startsWith(prefix)) {
      fields[key.slice(prefix.length)] = value;
    }
  }
  return fields;
}

export function stageRefs(
  snapshot: ContentSnapshot,
  stageId: string,
  slot: string,
): StageRef[] {
  return snapshot.stageContent
    .filter((row) => row.stage_id === stageId && row.slot === slot)
    .sort((a, b) => a.sort - b.sort)
    .map((row) => ({ ref_table: row.ref_table, ref_id: row.ref_id }));
}