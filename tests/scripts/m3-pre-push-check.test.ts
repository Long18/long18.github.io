/* eslint-disable @typescript-eslint/ban-ts-comment -- node built-ins for script gate */
// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const script = join(repoRoot, 'scripts/m3-pre-push-check.mjs');

describe('m3-pre-push-check', () => {
  it('passes on the v4 workflow tree', () => {
    const result = spawnSync(process.execPath, [script], {
      cwd: repoRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        VITE_SUPABASE_URL: '',
      },
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('commits ahead of origin/main');
    expect(result.stdout).toMatch(/dropped on push: deploy\.yml/);
    expect(result.stdout).toMatch(/introduced on push: pages\.yml/);
  });
});