#!/usr/bin/env node
// Task dispatcher for subagents - generates task briefs and dispatches to appropriate agents
// Usage: node scripts/dispatch-task.mjs --agent <agent-name> --task <task-name> --brief <brief-file>

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = resolve(fileURLToPath(import.meta.url), '..');
const root = resolve(__dirname, '..');

const AGENTS = [
  'product-analyst',
  'software-architect',
  'ui-ux-designer',
  'frontend-engineer',
  'threejs-engineer',
  'backend-engineer',
  'qa-engineer',
  'security-reviewer',
  'performance-reviewer',
  'code-reviewer',
];

const args = process.argv.slice(2);
function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 ? args[idx + 1] : null;
}

const agentName = getArg('agent');
const taskName = getArg('task');
const briefFile = getArg('brief');
const useWorktree = args.includes('--worktree');

if (!agentName || !taskName) {
  console.error('Usage: node scripts/dispatch-task.mjs --agent <name> --task <name> [--brief <file>] [--worktree]');
  console.error('\nAvailable agents:', AGENTS.join(', '));
  process.exit(1);
}

if (!AGENTS.includes(agentName)) {
  console.error(`Unknown agent: ${agentName}`);
  console.error('Available:', AGENTS.join(', '));
  process.exit(1);
}

// Read brief if provided
let briefContent = '';
if (briefFile) {
  const briefPath = resolve(root, briefFile);
  if (!existsSync(briefPath)) {
    console.error(`Brief file not found: ${briefPath}`);
    process.exit(1);
  }
  briefContent = readFileSync(briefPath, 'utf-8');
}

// Generate task brief
const taskBrief = `# Task: ${taskName}

## Agent: ${agentName}

## Context
- Repository: long18.github.io (Portfolio v4)
- Architecture: docs/foundation/architecture.md
- Design: DESIGN.md, docs/design/design-system/tokens.md
- Decisions: docs/decisions.md

## Acceptance Criteria
${briefContent || 'See task brief file or orchestrator instructions.'}

## Verification Commands
- pnpm typecheck
- pnpm lint
- pnpm test:unit
- pnpm build (if applicable)
- node scripts/check-file-length.mjs
- node scripts/check-docs.mjs (if docs changed)

## Output Format (METRICS)
STATUS: pass|fail
TASK: ${taskName}
FILES: <paths changed, one per line>
COMMANDS: <commands run>
METRICS:
- typecheck: pass|fail (<ms>)
- lint: pass|fail
- unit: pass|fail (N tests)
- verify: pass|fail|skipped (why)
NOTES: ≤5 bullets, facts only
ASK: <one question or none>
`;

// Write brief to orchestration briefs
const briefDir = join(root, 'docs', 'orchestration', 'briefs');
const briefPath = join(briefDir, `${taskName}.md`);
writeFileSync(briefPath, taskBrief);

console.log(`📋 Task brief created: ${briefPath}`);
console.log(`🤖 Agent: ${agentName}`);
console.log(`📝 Task: ${taskName}`);
if (useWorktree) {
  console.log(`🌳 Worktree: will be created for isolation`);
}
console.log('\n--- BRIEF ---');
console.log(taskBrief);
console.log('--- END ---');

// In real usage, this would call the Agent tool
// For now, output the prompt for manual dispatch
console.log('\n🚀 To dispatch, use the Agent tool with:');
console.log(`  subagent_type: "${agentName}"`);
console.log(`  prompt: (content above)`);
console.log(`  model: "sonnet"`);
console.log(`  effort: "low"`);