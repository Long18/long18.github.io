/* eslint-disable @typescript-eslint/ban-ts-comment -- node:path required by architecture brief */
// @ts-nocheck
import { join, normalize } from 'node:path';
import { describe, expect, it } from 'vitest';

const v4LayoutDirs = [
  'engine/core',
  'engine/input',
  'engine/audio',
  'engine/stages',
  'store',
  'hud',
  'panels',
  'plain',
  'content',
  'admin',
  'components/ui',
];

const placeholderPaths = import.meta.glob('../src/**/.gitkeep', {
  eager: true,
});

const coreSourcePaths = import.meta.glob('../src/engine/core/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const allSourcePaths = import.meta.glob('../src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const packageSourcePaths = import.meta.glob('../packages/*/src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const importsThree = (source: string) =>
  collectImportSpecifiers(source).some((spec) => spec === 'three' || spec.startsWith('three/'));

const importPattern =
  /(?:import\s+(?:type\s+)?(?:[^'"]+\s+from\s+)?|export\s+(?:type\s+)?[^'"]+\s+from\s+)['"]([^'"]+)['"]/g;

function collectImportSpecifiers(source: string): string[] {
  const specs: string[] = [];
  for (const match of source.matchAll(importPattern)) {
    specs.push(match[1]);
  }
  return specs;
}

/** Resolves a relative import against a repo-relative importer path (posix). */
export function resolveCoreImportTarget(
  importerRepoPath: string,
  specifier: string,
): string {
  const dir = importerRepoPath.replace(/\/[^/]+$/, '');
  return normalize(join(dir, specifier));
}

/** Returns a violation label when the import leaves engine/core; otherwise null. */
export function coreImportViolation(
  importerRepoPath: string,
  specifier: string,
): string | null {
  if (!specifier.startsWith('.')) {
    return `${importerRepoPath} → ${specifier}`;
  }
  const resolved = resolveCoreImportTarget(importerRepoPath, specifier);
  if (!resolved.startsWith('src/engine/core/')) {
    return `${importerRepoPath} → ${specifier}`;
  }
  return null;
}

describe('architecture', () => {
  it('lays out the v4 src folder tree', () => {
    const present = new Set(
      Object.keys(placeholderPaths).map((key) => {
        const match = key.match(/\/src\/(.+)\/\.gitkeep$/);
        return match?.[1] ?? '';
      }),
    );
    for (const rel of v4LayoutDirs) {
      expect(present.has(rel), rel).toBe(true);
    }
  });

  it('resolves core relative imports by path', () => {
    expect(
      coreImportViolation('src/engine/core/x.ts', '../render/y'),
    ).toBe('src/engine/core/x.ts → ../render/y');
    expect(
      coreImportViolation('src/engine/core/a/b.ts', '../c/d'),
    ).toBeNull();
  });

  it('keeps engine/core imports inside engine/core', () => {
    const violations: string[] = [];

    for (const [path, source] of Object.entries(coreSourcePaths)) {
      const file = path.replace('../src/', 'src/');
      for (const specifier of collectImportSpecifiers(source)) {
        const violation = coreImportViolation(file, specifier);
        if (violation) violations.push(violation);
      }
    }

    expect(violations).toEqual([]);
  });

  it('imports three only under packages/engine-world/src', () => {
    const sources = Object.entries({ ...allSourcePaths, ...packageSourcePaths });
    const offenders = sources
      .filter(([path]) => !path.startsWith('../packages/engine-world/src/'))
      .filter(([, source]) => importsThree(source))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
    // the world package is seen by the glob, so the rule is not vacuous
    expect(sources.some(([path, source]) => path.startsWith('../packages/engine-world/src/') && importsThree(source))).toBe(true);
  });

  it('keeps no second world tree under src/engine/world', () => {
    expect(Object.keys(allSourcePaths).filter((path) => path.startsWith('../src/engine/world/'))).toEqual([]);
  });

  it('imports gsap only under src/motion', () => {
    const offenders = Object.entries(allSourcePaths)
      .filter(([path]) => !path.startsWith('../src/motion/'))
      .filter(([, source]) =>
        collectImportSpecifiers(source).some((spec) => spec === 'gsap' || spec.startsWith('gsap/')),
      )
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});
