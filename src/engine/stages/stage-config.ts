import type { QualityTier } from '../core/quality/quality-manager';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMergePlain<T extends Record<string, unknown>>(
  base: T,
  override: Record<string, unknown>,
): T {
  const result = { ...base };

  for (const key of Object.keys(override)) {
    const baseValue = base[key];
    const overrideValue = override[key];

    if (isPlainObject(baseValue) && isPlainObject(overrideValue)) {
      result[key as keyof T] = deepMergePlain(baseValue, overrideValue) as T[keyof T];
    } else {
      result[key as keyof T] = overrideValue as T[keyof T];
    }
  }

  return result;
}

export function resolveStageConfig<T extends Record<string, unknown>>(
  base: T,
  low: Record<string, unknown>,
  tier: QualityTier,
): T {
  if (tier !== 'low') return base;
  return deepMergePlain(base, low);
}