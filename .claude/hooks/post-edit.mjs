#!/usr/bin/env node
// PostToolUse (Edit|MultiEdit|Write): warn-only checks on the one file just edited.
// Exit 2 sends the warnings back to the agent; the edit itself is never undone.
// Run by hand: echo '{"tool_input":{"file_path":"<abs path>"}}' | node .claude/hooks/post-edit.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

import { LINE_LIMIT, countLines } from '../../scripts/check-file-length.mjs';
import { findFrameLoopAllocations } from '../../scripts/lib/frame-loop-alloc.mjs';

const root = process.env.CLAUDE_PROJECT_DIR ?? resolve(import.meta.dirname, '../..');
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const filePath = input.tool_input?.file_path;
if (!filePath || !existsSync(filePath)) process.exit(0);

const rel = relative(root, filePath);
if (rel.startsWith('..') || !/\.(ts|tsx|mjs|css)$/.test(rel)) process.exit(0);

const warnings = [];

if (/^(src|scripts)\//.test(rel)) {
  const lines = countLines(filePath);
  if (lines > LINE_LIMIT) warnings.push(`${rel} has ${lines} lines (max ${LINE_LIMIT}): split it.`);
}

if (/^(src\/engine|packages\/engine-[\w-]+\/src)\//.test(rel) && /\.tsx?$/.test(rel)) {
  for (const hit of findFrameLoopAllocations(readFileSync(filePath, 'utf8'))) {
    warnings.push(`${rel}:${hit.line} \`${hit.text}\` inside ${hit.frame}: nothing is created in the frame loop; reuse a scratch object made outside it.`);
  }
}

if (/^(src|tests)\//.test(rel) && /\.tsx?$/.test(rel)) {
  const lint = spawnSync('pnpm', ['exec', 'eslint', '--max-warnings', '0', filePath], { cwd: root, encoding: 'utf8' });
  if (lint.status !== 0) warnings.push(`eslint:\n${(lint.stdout + lint.stderr).trim()}`);
}

if (warnings.length > 0) {
  console.error(warnings.join('\n'));
  process.exit(2);
}
