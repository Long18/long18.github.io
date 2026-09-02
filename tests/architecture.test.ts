import { describe, expect, it } from 'vitest';

const v4LayoutDirs = [
  'engine/core',
  'engine/input',
  'engine/render',
  'engine/render/passes',
  'engine/render/materials',
  'engine/render/shaders',
  'engine/camera',
  'engine/audio',
  'engine/assets',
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

const importPattern =
  /(?:import\s+(?:type\s+)?(?:[^'"]+\s+from\s+)?|export\s+(?:type\s+)?[^'"]+\s+from\s+)['"]([^'"]+)['"]/g;

function collectImportSpecifiers(source: string): string[] {
  const specs: string[] = [];
  for (const match of source.matchAll(importPattern)) {
    specs.push(match[1]);
  }
  return specs;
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

  it('keeps engine/core imports inside engine/core', () => {
    const violations: string[] = [];

    for (const [path, source] of Object.entries(coreSourcePaths)) {
      const file = path.replace('../src/', 'src/');
      for (const specifier of collectImportSpecifiers(source)) {
        if (specifier.startsWith('.')) {
          const normalized = specifier.replace(/^\.\//, '').replace(/^\.\.\//, '../');
          if (normalized.startsWith('../') || normalized.startsWith('..\\')) {
            violations.push(`${file} → ${specifier}`);
          }
          continue;
        }
        violations.push(`${file} → ${specifier}`);
      }
    }

    expect(violations).toEqual([]);
  });
});