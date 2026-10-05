/* eslint-disable @typescript-eslint/ban-ts-comment -- node built-ins for script gate */
// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const script = join(repoRoot, 'scripts/check-pages-workflow.mjs');

function runFixture(root: string) {
  return spawnSync(process.execPath, [script, '.'], {
    cwd: root,
    encoding: 'utf8',
  });
}

describe('check-pages-workflow', () => {
  it('passes on the repository workflow', () => {
    const result = spawnSync(process.execPath, [script], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    expect(result.status).toBe(0);
  });

  it('fails when pages.yml drops the publish dispatch', () => {
    const dir = mkdtempSync(join(tmpdir(), 'pages-wf-'));
    mkdirSync(join(dir, '.github/workflows'), { recursive: true });
    mkdirSync(join(dir, 'supabase/functions/publish'), { recursive: true });
    writeFileSync(
      join(dir, '.github/workflows/pages.yml'),
      'on:\n  push:\n    branches: [main]\n',
      'utf8',
    );
    writeFileSync(
      join(dir, 'supabase/functions/publish/index.ts'),
      "event_type: 'publish'\n",
      'utf8',
    );

    const result = runFixture(dir);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('repository_dispatch');
  });
});