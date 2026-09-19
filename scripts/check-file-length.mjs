#!/usr/bin/env node
// Fails when any .ts, .tsx, .mjs or .css under src/ or scripts/ exceeds LINE_LIMIT lines.
// Usage: node scripts/check-file-length.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LINE_LIMIT = 200;
const SOURCE_EXTS = new Set(['.ts', '.tsx', '.mjs', '.css']);

const defaultRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

/** @param {string} path */
function isGeneratedJsonPath(path) {
  return path.endsWith('.json') && path.includes('generated');
}

/** @param {string} path */
function isSourceFile(path) {
  const dot = path.lastIndexOf('.');
  return dot !== -1 && SOURCE_EXTS.has(path.slice(dot));
}

/**
 * @param {string} dir
 * @param {string[]} into
 */
function walkDir(dir, into) {
  if (!existsSync(dir)) {
    return;
  }
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) {
      continue;
    }
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walkDir(path, into);
    } else if (isSourceFile(path) && !isGeneratedJsonPath(path)) {
      into.push(path);
    }
  }
}

/** @param {string} filePath */
export function countLines(filePath) {
  return readFileSync(filePath, 'utf8').split('\n').length;
}

/**
 * @param {string[]} roots Absolute or repo-relative roots
 * @param {string} [repoRoot]
 */
export function findOversizedFiles(roots, repoRoot = defaultRoot) {
  const files = [];
  for (const root of roots) {
    const abs = root.startsWith('/') ? root : join(repoRoot, root);
    walkDir(abs, files);
  }
  const violations = [];
  for (const file of files) {
    const lines = countLines(file);
    if (lines > LINE_LIMIT) {
      violations.push({ path: relative(repoRoot, file), lines });
    }
  }
  violations.sort((a, b) => a.path.localeCompare(b.path));
  return { files, violations };
}

/**
 * @param {string[]} roots
 * @param {string} [repoRoot]
 * @returns {number} exit code
 */
export function runCheck(roots, repoRoot = defaultRoot) {
  const { files, violations } = findOversizedFiles(roots, repoRoot);
  if (violations.length > 0) {
    for (const { path, lines } of violations) {
      console.error(`check-file-length: ${path} has ${lines} lines (max ${LINE_LIMIT})`);
    }
    return 1;
  }
  console.log(`check-file-length: ok (${files.length} files)`);
  return 0;
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const extraRoots = process.argv.slice(2);
  if (extraRoots.length > 0) {
    const root = extraRoots[0];
    process.exit(runCheck([root], root));
  }
  process.exit(runCheck(['src', 'scripts']));
}