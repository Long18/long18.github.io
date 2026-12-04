import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..');

const snapshot = spawnSync(process.execPath, ['scripts/build-content-snapshot.mjs'], {
  cwd: root,
  stdio: 'inherit',
});
if (snapshot.status !== 0) {
  process.exit(snapshot.status ?? 1);
}

const enPath = join(root, 'src/content/snapshot/generated/en.json');
if (!existsSync(enPath)) {
  console.error('m3:local-pipeline: missing src/content/snapshot/generated/en.json');
  process.exit(1);
}

const en = JSON.parse(readFileSync(enPath, 'utf8'));
if (!Array.isArray(en.projects) || en.projects.length === 0) {
  console.error('m3:local-pipeline: snapshot has no published projects');
  process.exit(1);
}

const withSections = en.projects.some(
  (project) => Array.isArray(project.sections) && project.sections.length > 0,
);
if (!withSections) {
  console.error('m3:local-pipeline: no project with sections (project editor output)');
  process.exit(1);
}

console.log(
  `m3:local-pipeline: ok (${en.projects.length} projects, fixture or supabase snapshot)`,
);