// Milestone definitions for feature gates check (M0-M3)
export const MILESTONES_0_3 = [
  {
    id: 'M0',
    name: 'Governance',
    checks: [
      { name: 'check-docs passes', type: 'command', command: 'node scripts/check-docs.mjs' },
    ],
  },
  {
    id: 'M1',
    name: 'Scaffold and minimal engine',
    checks: [
      { name: 'Vite config exists', type: 'file', path: 'vite.config.ts' },
      { name: 'TypeScript config exists', type: 'file', path: 'tsconfig.json' },
      { name: 'Engine core folder exists', type: 'dir', path: 'src/engine/core' },
      { name: 'Package.json has required scripts', type: 'custom', checkName: 'packageScripts' },
    ],
  },
  {
    id: 'M2',
    name: 'Timeline and interface',
    checks: [
      { name: 'Core test files exist', type: 'custom', checkName: 'coreTestFiles' },
      { name: 'Virtual scroll module exists', type: 'file', path: 'src/engine/core/scroll/scroll.ts' },
      { name: 'Timeline module exists', type: 'file', path: 'src/engine/core/timeline/timeline.ts' },
      { name: 'Gates module exists', type: 'file', path: 'src/engine/core/gates/index.ts' },
      { name: 'Quality stepper exists', type: 'file', path: 'src/engine/core/quality/quality-stepper.ts' },
      { name: 'Untested timeline and quality stepper are a documented gap', type: 'gap', doc: 'docs/features/engine/README.md', text: '`createQualityStepper`' },
      { name: 'Loading state module exists', type: 'file', path: 'src/engine/core/loading/loading-state.ts' },
      { name: 'Store snapshot exists', type: 'file', path: 'src/store/experience-store.ts' },
      { name: 'HUD React components exist', type: 'dir', path: 'src/hud' },
    ],
  },
  {
    id: 'M3',
    name: 'Content',
    checks: [
      { name: 'Supabase migrations folder exists', type: 'dir', path: 'supabase/migrations' },
      { name: 'RLS tests exist', type: 'file', path: 'supabase/tests/explore_map_rls.test.sql' },
      { name: 'Build-time snapshot script exists', type: 'file', path: 'scripts/build-content-snapshot.mjs' },
      { name: 'Publish Edge Function exists', type: 'file', path: 'supabase/functions/publish-workflow/index.ts' },
      { name: 'Content schemas exist', type: 'dir', path: 'src/content/schema' },
      { name: 'Admin folder exists (lazy loaded)', type: 'dir', path: 'src/admin' },
    ],
  },
];