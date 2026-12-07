import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2]
  ? join(process.cwd(), process.argv[2])
  : join(import.meta.dirname, '..');
const pagesPath = join(root, '.github/workflows/pages.yml');
const publishPath = join(root, 'supabase/functions/publish-workflow/index.ts');

function fail(messages) {
  console.error('check-pages-workflow:');
  for (const line of messages) {
    console.error(`  - ${line}`);
  }
  process.exit(1);
}

const pages = readFileSync(pagesPath, 'utf8');
const publishSource = readFileSync(publishPath, 'utf8');

const errors = [];

if (!pages.includes('repository_dispatch:') || !/\n\s+-\s+publish\s*$/m.test(pages)) {
  errors.push('pages.yml must listen for repository_dispatch type publish');
}

const snapshotIdx = pages.indexOf('pnpm content:snapshot');
const buildIdx = pages.indexOf('pnpm build');
if (snapshotIdx === -1) {
  errors.push('pages.yml must run pnpm content:snapshot');
} else if (buildIdx === -1 || snapshotIdx > buildIdx) {
  errors.push('content:snapshot step must appear before pnpm build');
}

if (!pages.includes('VITE_SUPABASE_URL') || !pages.includes('VITE_SUPABASE_ANON_KEY')) {
  errors.push('snapshot step must pass VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
}

// Tracking tags each event with the build channel; without it production reports app_channel "local".
const buildStep = pages.slice(pages.indexOf('run: pnpm build'));
for (const name of ['VITE_APP_CHANNEL', 'VITE_COMMIT_SHA']) {
  if (!buildStep.includes(`${name}:`)) errors.push(`pnpm build step must set ${name}`);
}

if (!publishSource.includes("event_type: 'publish'")) {
  errors.push("publish Edge Function must dispatch event_type publish");
}

if (errors.length > 0) {
  fail(errors);
}

console.log('check-pages-workflow: publish → snapshot → build contract ok');