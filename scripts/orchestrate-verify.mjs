#!/usr/bin/env node
// Orchestration verification runner - runs all verification gates for a task
// Usage: node scripts/orchestrate-verify.mjs [--scope <scope>] [--skip <gate>]

import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(import.meta.url), '..');
const root = resolve(__dirname, '..');

const args = process.argv.slice(2);
const scope = args.includes('--scope') ? args[args.indexOf('--scope') + 1] : 'full';
const skip = args.includes('--skip') ? args[args.indexOf('--skip') + 1].split(',') : [];

const GATES = [
  { name: 'typecheck', cmd: 'pnpm typecheck', desc: 'TypeScript strict check', skipable: false },
  { name: 'lint', cmd: 'pnpm lint', desc: 'ESLint zero warnings', skipable: false },
  { name: 'test:unit', cmd: 'pnpm test:unit', desc: 'Vitest unit tests', skipable: scope !== 'full' },
  { name: 'build', cmd: 'pnpm build', desc: 'Vite production build', skipable: scope !== 'full' },
  { name: 'check-file-length', cmd: 'node scripts/check-file-length.mjs', desc: 'File length ≤200 lines', skipable: false },
  { name: 'check-docs', cmd: 'node scripts/check-docs.mjs', desc: 'Documentation structure', skipable: scope !== 'full' },
  { name: 'check-commits', cmd: 'node scripts/check-commits.mjs', desc: 'Git commit conventions', skipable: scope !== 'full' },
  { name: 'test:a11y', cmd: 'pnpm test:a11y', desc: 'Playwright + axe a11y', skipable: scope !== 'full' },
];

function runGate(gate) {
  if (skip.includes(gate.name)) {
    console.log(`⏭  SKIP: ${gate.name} (${gate.desc})`);
    return { name: gate.name, skipped: true, passed: true };
  }

  console.log(`\n🔍 ${gate.name}: ${gate.desc}`);
  const start = Date.now();
  const result = spawnSync('cmd', ['/c', gate.cmd], {
    cwd: root,
    stdio: 'inherit',
    shell: true,
  });
  const duration = Date.now() - start;

  if (result.status === 0) {
    console.log(`✅ PASS: ${gate.name} (${duration}ms)`);
    return { name: gate.name, passed: true, duration };
  } else {
    console.log(`❌ FAIL: ${gate.name} (${duration}ms)`);
    return { name: gate.name, passed: false, duration };
  }
}

async function main() {
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║          Portfolio v4 - Orchestration Verify             ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log(`Scope: ${scope}`);
  console.log(`Skip: ${skip.length ? skip.join(', ') : 'none'}`);

  const results = [];
  let allPassed = true;

  for (const gate of GATES) {
    const result = runGate(gate);
    results.push(result);
    if (!result.passed && !result.skipped) {
      allPassed = false;
      if (!gate.skipable) {
        console.log('\n💥 Non-skippable gate failed. Stopping.');
        break;
      }
    }
  }

  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║                      SUMMARY                              ║');
  console.log('╚══════════════════════════════════════════════════════════╝');

  for (const r of results) {
    const status = r.skipped ? '⏭ SKIP' : (r.passed ? '✅ PASS' : '❌ FAIL');
    const time = r.duration ? ` (${r.duration}ms)` : '';
    console.log(`  ${status}: ${r.name}${time}`);
  }

  console.log(`\n${allPassed ? '🎉 ALL GATES PASSED' : '💥 SOME GATES FAILED'}`);

  process.exit(allPassed ? 0 : 1);
}

main();