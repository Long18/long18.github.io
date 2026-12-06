// Custom check implementations for feature gates
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const CUSTOM_CHECKS = {
  packageScripts: (root) => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    const required = ['dev', 'build', 'typecheck', 'lint', 'test:unit', 'verify'];
    const missing = required.filter(s => !pkg.scripts?.[s]);
    return missing.length === 0
      ? { pass: true }
      : { pass: false, message: `Missing scripts: ${missing.join(', ')}` };
  },

  coreTestFiles: (root) => {
    const testFiles = [
      'tests/engine/core/scroll/scroll.test.ts',
      'tests/engine/core/timeline/timeline.test.ts',
      'tests/engine/core/gates/hold.test.ts',
      'tests/engine/core/quality/quality-stepper.test.ts',
      'tests/engine/core/loading/loading-state.test.ts',
    ];
    const missing = testFiles.filter(f => !existsSync(join(root, f)));
    return missing.length === 0
      ? { pass: true }
      : { pass: false, message: `Missing test files: ${missing.join(', ')}` };
  },

  stageFolders: (root) => {
    const stages = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'];
    const missing = [];
    for (const stage of stages) {
      const stageDir = join(root, 'src/engine/stages', stage);
      if (!existsSync(stageDir)) {
        missing.push(`src/engine/stages/${stage}/`);
      }
    }
    return missing.length === 0
      ? { pass: true }
      : { pass: false, message: `Missing stage folders: ${missing.join(', ')}` };
  },

  axeDependency: (root) => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    const hasAxe = pkg.devDependencies?.['@axe-core/playwright'] || pkg.dependencies?.['@axe-core/playwright'];
    return hasAxe ? { pass: true } : { pass: false, message: '@axe-core/playwright not installed' };
  },

  deployTrigger: (root) => {
    const pagesWorkflow = readFileSync(join(root, '.github/workflows/pages.yml'), 'utf8');
    if (pagesWorkflow.includes('repository_dispatch') && pagesWorkflow.includes('publish')) {
      return { pass: true };
    }
    return { pass: false, message: 'pages.yml must listen for repository_dispatch type publish' };
  },
};