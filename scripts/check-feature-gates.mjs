#!/usr/bin/env node
// Feature gates check for CI. Fails when a milestone's completion criteria are not met.
// Milestones are defined in scripts/feature-gates/milestones.mjs
// Usage: node scripts/check-feature-gates.mjs [--milestone=M0] [--all]

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { MILESTONES_0_3 } from './feature-gates/milestones.mjs';
import { MILESTONES_4_7 } from './feature-gates/milestones-4-7.mjs';

const MILESTONES = [...MILESTONES_0_3, ...MILESTONES_4_7];
import { CUSTOM_CHECKS } from './feature-gates/custom-checks.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function runCommand(cmd) {
  const result = spawnSync(cmd, { shell: true, cwd: root, stdio: 'pipe', encoding: 'utf8' });
  return { pass: result.status === 0, output: result.stdout + result.stderr };
}

function checkFile(path) {
  const fullPath = join(root, path);
  return { pass: existsSync(fullPath), message: existsSync(fullPath) ? '' : `Missing file: ${path}` };
}

function checkDir(path) {
  const fullPath = join(root, path);
  return { pass: existsSync(fullPath), message: existsSync(fullPath) ? '' : `Missing directory: ${path}` };
}

// Passes when the doc's "Known gaps" section names the gap, so an unbuilt feature is recorded, not faked.
function checkGap(doc, text) {
  const fullPath = join(root, doc);
  const source = existsSync(fullPath) ? readFileSync(fullPath, 'utf8') : '';
  const gaps = source.split(/^## Known gaps\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  return gaps.includes(text)
    ? { pass: true }
    : { pass: false, message: `${doc} "Known gaps" must mention: ${text}` };
}

function runCheck(check) {
  switch (check.type) {
    case 'command':
      return runCommand(check.command);
    case 'file':
      return checkFile(check.path);
    case 'dir':
      return checkDir(check.path);
    case 'gap':
      return checkGap(check.doc, check.text);
    case 'custom':
      return CUSTOM_CHECKS[check.checkName](root);
    default:
      return { pass: false, message: `Unknown check type: ${check.type}` };
  }
}

function runMilestoneChecks(milestone) {
  console.log(`\n=== ${milestone.id}: ${milestone.name} ===`);
  let allPassed = true;
  for (const check of milestone.checks) {
    const result = runCheck(check);
    const status = result.pass ? '✓' : '✗';
    console.log(`  ${status} ${check.name}`);
    if (!result.pass && result.message) {
      console.log(`      ${result.message}`);
    }
    if (!result.pass) allPassed = false;
  }
  return allPassed;
}

function parseArgs() {
  const args = process.argv.slice(2);
  const milestoneArg = args.find(a => a.startsWith('--milestone='));
  const allArg = args.includes('--all');
  return {
    milestone: milestoneArg ? milestoneArg.split('=')[1] : null,
    all: allArg,
  };
}

function main() {
  const { milestone, all } = parseArgs();

  console.log('Feature Gates Check');
  console.log('===================');

  let overallPassed = true;

  if (milestone) {
    const m = MILESTONES.find(m => m.id === milestone.toUpperCase());
    if (!m) {
      console.error(`Unknown milestone: ${milestone}`);
      console.error(`Valid milestones: ${MILESTONES.map(m => m.id).join(', ')}`);
      process.exit(1);
    }
    overallPassed = runMilestoneChecks(m);
  } else if (all) {
    for (const m of MILESTONES) {
      const passed = runMilestoneChecks(m);
      if (!passed) overallPassed = false;
    }
  } else {
    for (const m of MILESTONES) {
      const passed = runMilestoneChecks(m);
      if (!passed) overallPassed = false;
    }
  }

  console.log('\n===================');
  if (overallPassed) {
    console.log('All feature gates passed.');
    process.exit(0);
  } else {
    console.error('One or more feature gates failed.');
    process.exit(1);
  }
}

main();