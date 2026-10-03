/**
 * @param {unknown} value
 * @returns {value is { en: string, vi?: string }}
 */
export function isI18nField(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const keys = Object.keys(value);
  if (!keys.includes('en')) {
    return false;
  }
  if (keys.some((key) => key !== 'en' && key !== 'vi')) {
    return false;
  }
  if (typeof value.en !== 'string') {
    return false;
  }
  if (
    'vi' in value &&
    value.vi !== undefined &&
    typeof value.vi !== 'string'
  ) {
    return false;
  }
  return true;
}

/**
 * @param {Record<string, string>} en
 * @param {Record<string, string>} vi
 */
export function compareHudCatalogs(en, vi) {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];
  const enKeys = new Set(Object.keys(en));
  const viKeys = new Set(Object.keys(vi));

  for (const key of viKeys) {
    if (!enKeys.has(key)) {
      errors.push(`vi-only HUD key: ${key}`);
    }
  }
  for (const key of enKeys) {
    if (!viKeys.has(key)) {
      warnings.push(`en-only HUD key (English fallback): ${key}`);
    }
    const value = en[key];
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`empty English HUD string: ${key}`);
    }
  }

  return { errors, warnings, hudKeys: enKeys.size, viKeys: viKeys.size };
}

/**
 * @param {unknown} value
 * @param {string} path
 * @param {(path: string, field: { en: string, vi?: string }) => void} visit
 */
export function walkI18nFields(value, path, visit) {
  if (isI18nField(value)) {
    visit(path, value);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      walkI18nFields(value[i], `${path}[${i}]`, visit);
    }
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const childPath = path ? `${path}.${key}` : key;
      walkI18nFields(child, childPath, visit);
    }
  }
}

/**
 * @param {unknown} rows
 */
export function auditContentI18n(rows) {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];
  let fieldCount = 0;

  walkI18nFields(rows, 'content', (path, field) => {
    fieldCount += 1;
    if (field.en.trim() === '') {
      // D46: optional copy may stay empty until the owner fills it in the admin.
      return;
    }
    if (
      field.vi === undefined ||
      (typeof field.vi === 'string' && field.vi.trim() === '')
    ) {
      warnings.push(`missing Vietnamese content: ${path}`);
    }
  });

  return { errors, warnings, fieldCount };
}

/**
 * @param {string[]} errors
 * @param {string[]} warnings
 */
export function formatI18nProblems(errors, warnings) {
  const lines = [];
  for (const line of errors) {
    lines.push(`  - error: ${line}`);
  }
  for (const line of warnings) {
    lines.push(`  - warn: ${line}`);
  }
  return lines;
}