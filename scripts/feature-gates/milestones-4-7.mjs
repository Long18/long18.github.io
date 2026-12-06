// Milestone definitions for feature gates check (M4-M7)
export const MILESTONES_4_7 = [
  {
    id: 'M6',
    name: 'Plain mode and polish',
    checks: [
      { name: 'Pre-render script exists', type: 'file', path: 'scripts/prerender.mjs' },
      { name: 'Check prerender script exists', type: 'file', path: 'scripts/check-prerender.mjs' },
      { name: 'Plain pages folder exists', type: 'dir', path: 'src/plain' },
      { name: 'Accessibility test config exists', type: 'file', path: 'playwright.config.ts' },
      { name: 'Axe Playwright dependency installed', type: 'custom', checkName: 'axeDependency' },
      { name: 'i18n messages exist (en/vi)', type: 'file', path: 'src/i18n/messages.ts' },
    ],
  },
  {
    id: 'M4',
    name: 'Stages',
    checks: [
      { name: 'Stage registry exists', type: 'file', path: 'src/engine/stages/stage-registry.ts' },
      { name: 'Stage views for all 6 stages exist', type: 'custom', checkName: 'stageFolders' },
      { name: 'World sets folder exists', type: 'dir', path: 'src/engine/world/sets' },
      { name: 'Stage content schema exists', type: 'file', path: 'src/content/stages.ts' },
    ],
  },
  {
    id: 'M5',
    name: 'Effects and sound',
    checks: [
      { name: 'Audio core folder exists', type: 'dir', path: 'src/engine/audio' },
      { name: 'Shaders folder exists', type: 'dir', path: 'src/engine/render/shaders' },
      { name: 'Post-processing folder exists', type: 'dir', path: 'src/engine/render/post' },
      { name: 'Audio beds module exists', type: 'file', path: 'src/engine/audio/beds.ts' },
      { name: 'One-shots module exists', type: 'file', path: 'src/engine/audio/one-shots.ts' },
    ],
  },
  {
    id: 'M7',
    name: 'Release',
    checks: [
      { name: 'Archive folder exists', type: 'dir', path: 'public/archive' },
      { name: 'Check archive script exists', type: 'file', path: 'scripts/check-archive.mjs' },
      { name: 'Pages workflow exists', type: 'file', path: '.github/workflows/pages.yml' },
      { name: 'Deploy workflow trigger exists', type: 'custom', checkName: 'deployTrigger' },
    ],
  },
];