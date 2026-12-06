/** Stage copy accessor — reads from snapshot. */
import type { ContentSnapshot } from './snapshot/build-snapshot';

/** Get copy for a stage in a locale, with fallback to English. */
export function stageCopy(
  snapshot: ContentSnapshot,
  locale: 'en' | 'vi',
  stageId: string,
  fallbackToEn = true,
): Record<string, string> {
  const stage = snapshot.stages[stageId];
  if (!stage) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(stage)) {
    if (typeof value === 'object' && value !== null) {
      const v = value as { en: string; vi: string };
      result[key] = v[locale] ?? (fallbackToEn ? v.en : '') ?? '';
    } else {
      result[key] = String(value);
    }
  }
  return result;
}