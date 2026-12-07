import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const FN_DIR = 'supabase/functions/track-client-event';
// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/track-client-event/handler';
const loadHandler = (): Promise<Record<string, unknown>> => import(/* @vite-ignore */ HANDLER_PATH);

describe('track-client-event module graph', () => {
  it('exports every name index.ts imports from handler.ts', async () => {
    const handler = await loadHandler();
    // Deno fails the worker at boot ("does not provide an export named ...") when one is missing.
    const index = readFileSync(`${FN_DIR}/index.ts`, 'utf8');
    const block = /import\s*\{([^}]*)\}\s*from\s*'\.\/handler\.ts'/.exec(index)?.[1] ?? '';
    const valueNames = block
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name && !name.startsWith('type '));
    expect(valueNames.length).toBeGreaterThan(0);
    for (const name of valueNames) {
      expect(handler, name).toHaveProperty(name);
    }
  });

  it('serves the generated allowlist', async () => {
    const handler = await loadHandler();
    expect(handler.ALLOWED_TRACKING_EVENT_NAMES).toContain('page_view');
  });
});
