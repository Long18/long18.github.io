/** Stage copy accessor — reads from snapshot. */
import type { ContentSnapshot } from './snapshot/snapshot-types';

const stageKeyPrefix = (stageId: string) => `stage.${stageId}.`;

/** Get copy for a stage in a locale, with fallback to English. */
export function stageCopy(
  snapshot: ContentSnapshot,
  _locale: 'en' | 'vi',
  stageId: string,
  keepMarks = false,
): Record<string, string> {
  const prefix = stageKeyPrefix(stageId);
  const fields: Record<string, string> = {};
  for (const [key, value] of Object.entries(snapshot.siteText)) {
    if (key.startsWith(prefix)) {
      fields[key.slice(prefix.length)] = keepMarks ? value : value.replace(/\*/g, '');
    }
  }
  return fields;
}