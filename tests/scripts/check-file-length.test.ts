/* eslint-disable @typescript-eslint/ban-ts-comment -- node built-ins for script gate fixture */
// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
const script = join(repoRoot, 'scripts/check-file-length.mjs');
const LINE_LIMIT = 200;

function runScript(root: string) {
  return spawnSync(process.execPath, [script, root], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
}

describe('check-file-length', () => {
  it('exits non-zero on a fixture file over the line limit', () => {
    const dir = mkdtempSync(join(tmpdir(), 'file-length-'));
    const body = Array.from({ length: LINE_LIMIT + 1 }, (_, i) => `// ${i}`).join(
      '\n',
    );
    writeFileSync(join(dir, 'oversized.ts'), `${body}\n`, 'utf8');

    const result = runScript(dir);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/oversized\.ts/);
  });

  it('passes when every file is within the limit', () => {
    const dir = mkdtempSync(join(tmpdir(), 'file-length-ok-'));
    writeFileSync(join(dir, 'small.ts'), 'export const ok = true;\n', 'utf8');

    const result = runScript(dir);
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/check-file-length: ok/);
  });
});