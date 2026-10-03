#!/usr/bin/env node
// Usage: node scripts/check-i18n.mjs
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

import {
  auditContentI18n,
  compareHudCatalogs,
  formatI18nProblems,
} from './lib/i18n-parity.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

async function loadContentRows() {
  const generatedEn = join(root, 'src/content/snapshot/generated/en.json');
  const runtimeSnapshot = existsSync(generatedEn)
    ? 'src/content/snapshot/generated/en.json'
    : null;
  const vite = await createServer({
    configFile: join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  try {
    const { snapshotFixture } = await vite.ssrLoadModule(
      '/src/content/snapshot/fixture.ts',
    );
    const source = runtimeSnapshot
      ? `src/content/snapshot/fixture.ts (runtime snapshot: ${runtimeSnapshot})`
      : 'src/content/snapshot/fixture.ts';
    return { rows: snapshotFixture, source };
  } finally {
    await vite.close();
  }
}

async function main() {
  const enPath = join(root, 'src/i18n/en.json');
  const viPath = join(root, 'src/i18n/vi.json');
  const en = JSON.parse(readFileSync(enPath, 'utf8'));
  const vi = JSON.parse(readFileSync(viPath, 'utf8'));

  const hud = compareHudCatalogs(en, vi);
  const { rows, source } = await loadContentRows();
  const content = auditContentI18n(rows);

  const errors = [...hud.errors, ...content.errors];
  const warnings = [...hud.warnings, ...content.warnings];

  if (warnings.length) {
    console.error(`check-i18n: ${warnings.length} warning(s)`);
    for (const line of formatI18nProblems([], warnings)) {
      console.error(line);
    }
  }

  if (errors.length) {
    console.error(`check-i18n: ${errors.length} problem(s)`);
    for (const line of formatI18nProblems(errors, [])) {
      console.error(line);
    }
    process.exit(1);
  }

  console.log(
    `check-i18n: ok (${hud.hudKeys} HUD keys, ${content.fieldCount} content i18n fields, ${warnings.length} warning(s); contentSource=${source})`,
  );
}

await main();