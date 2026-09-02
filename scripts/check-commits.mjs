#!/usr/bin/env node
// Checks commit messages and commit contents against the Git rules in CLAUDE.md.
// It fails when a commit:
//   1. is a merge commit (history is linear)
//   2. has a subject that is not `type(scope): description` with a known type and a lower-case kebab scope
//   3. has a subject over 72 characters, ending in a full stop, or starting its description with a capital
//   4. uses the word "add" (or adds, added, adding) anywhere in the message
//   5. has a body that is not a list of `- ` bullets after one blank line
//   6. carries a Co-authored-by or Signed-off-by trailer
//   7. contains a path that is never committed (.cursor/, .omc/, evidence/, .DS_Store, local settings)
//   8. was authored with an address other than the repository's own `user.email`, when one is set
// Usage: node scripts/check-commits.mjs [<revision range>]
//   Default range: commits after `.commit-check-base` when that file exists;
//   else commits not yet on the upstream branch; else the whole history.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, cwd: root }).trim();
const tryGit = (...args) => {
  try {
    return git(...args);
  } catch {
    return null;
  }
};

const TYPES = ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'perf', 'style', 'build', 'ci', 'revert'];
const SUBJECT = new RegExp(`^(${TYPES.join('|')})(\\(([^)]*)\\))?(!)?: (.+)$`);
const SCOPE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_SUBJECT = 72;
const BANNED_WORD = /\badd(s|ed|ing)?\b/i;
const TRAILER = /^(co-authored-by|signed-off-by):/i;
const NEVER_COMMITTED = [/^\.cursor\//, /^\.omc\//, /(^|\/)evidence\//, /(^|\/)\.DS_Store$/, /^\.claude\/settings\.local\.json$/, /^CLAUDE\.local\.md$/];

const defaultRange = () => {
  const baseFile = resolve(root, '.commit-check-base');
  if (existsSync(baseFile)) {
    const base = readFileSync(baseFile, 'utf8').trim();
    if (base && tryGit('rev-parse', '--verify', '--quiet', `${base}^{commit}`)) return `${base}..HEAD`;
  }
  if (tryGit('rev-parse', '--verify', '--quiet', '@{upstream}')) return '@{upstream}..HEAD';
  return 'HEAD';
};

const range = process.argv[2] ?? defaultRange();
const localEmail = tryGit('config', '--local', 'user.email');
const hashes = (tryGit('rev-list', '--reverse', range) ?? '').split('\n').filter(Boolean);

const problems = [];
for (const hash of hashes) {
  const short = hash.slice(0, 7);
  const report = (text) => problems.push(`${short} ${text}`);
  const [parents, email, subject, ...bodyParts] = git('show', '-s', '--format=%P%x1f%ae%x1f%s%x1f%b', hash).split('\x1f');
  const body = bodyParts.join('\x1f');

  if (parents.split(' ').filter(Boolean).length > 1) {
    report('is a merge commit; rebase instead');
    continue;
  }

  const match = SUBJECT.exec(subject);
  if (!match) {
    report(`subject is not "type(scope): description" with a type from ${TYPES.join(', ')}: "${subject}"`);
  } else {
    const [, , , scope, , description] = match;
    if (scope !== undefined && !SCOPE.test(scope)) report(`scope "${scope}" is not lower-case kebab`);
    if (/^[A-Z][a-z]/.test(description)) report(`description starts with a capital: "${description}"`);
    if (description.endsWith('.')) report('subject ends with a full stop');
  }
  if (subject.length > MAX_SUBJECT) report(`subject is ${subject.length} characters; the limit is ${MAX_SUBJECT}`);

  const message = `${subject}\n${body}`;
  const banned = BANNED_WORD.exec(message);
  if (banned) report(`uses the word "${banned[0]}"; say what the change does with another verb`);

  const lines = body.split('\n').map((line) => line.trimEnd());
  for (const line of lines) {
    if (line === '') continue;
    if (TRAILER.test(line)) report(`has a trailer that is not allowed: "${line}"`);
    else if (!/^- \S/.test(line) && !/^ {2}\S/.test(line) && !/^BREAKING CHANGE: /.test(line)) {
      report(`body line is not a "- " bullet: "${line.slice(0, 60)}"`);
      break;
    }
  }

  const files = git('show', '--format=', '--name-only', hash).split('\n').filter(Boolean);
  for (const file of files) {
    if (NEVER_COMMITTED.some((pattern) => pattern.test(file))) report(`contains ${file}, which is never committed`);
  }

  if (localEmail && email !== localEmail) report(`is authored as ${email}; this repository's user.email is ${localEmail}`);
}

if (!localEmail) console.log('check-commits: note: no user.email is set for this repository, so author addresses were not checked');
if (problems.length) {
  console.error(`check-commits: ${problems.length} problem(s) in ${hashes.length} commit(s) of ${range}\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`check-commits: ok (${hashes.length} commit(s) in ${range})`);
