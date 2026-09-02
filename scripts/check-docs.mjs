#!/usr/bin/env node
// Docs gate for this repository. It fails when:
//   1. a folder under docs/ has no README.md
//   2. a README.md under docs/ does not mention every file and subfolder next to it
//   3. a document under docs/ has no `Status:` line near the top, or no "Known gaps" heading
//   4. a relative link in any Markdown file points at something that does not exist
//   5. a prototype layer folder has no README.md
//   6. a document under docs/ contains a Mermaid block (diagrams are diagram-design .html files)
// Usage: node scripts/check-docs.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');
const problems = [];
const rel = (path) => relative(root, path);
const isDir = (path) => statSync(path).isDirectory();
const visible = (name) => !name.startsWith('.');

const walk = (dir, visit) => {
  visit(dir);
  for (const name of readdirSync(dir).filter(visible)) {
    const path = join(dir, name);
    if (isDir(path)) walk(path, visit);
  }
};

// 1 and 2: every docs folder is indexed by its own README
walk(docs, (dir) => {
  const readme = join(dir, 'README.md');
  if (!existsSync(readme)) {
    problems.push(`${rel(dir)}/ has no README.md`);
    return;
  }
  const text = readFileSync(readme, 'utf8');
  for (const name of readdirSync(dir).filter(visible)) {
    if (name === 'README.md') continue;
    const path = join(dir, name);
    const mention = isDir(path) ? `${name}/` : name;
    if (!text.includes(mention)) problems.push(`${rel(readme)} does not list ${mention}`);
  }
});

// 3: shape of every document under docs/
const markdownFiles = [];
const collect = (dir, into) => {
  for (const name of readdirSync(dir).filter(visible)) {
    const path = join(dir, name);
    if (isDir(path)) {
      if (rel(path) === join('references', 'reference-site', 'evidence')) continue;
      collect(path, into);
    } else if (name.endsWith('.md')) {
      into.push(path);
    }
  }
};
collect(docs, markdownFiles);
for (const file of markdownFiles) {
  const text = readFileSync(file, 'utf8');
  const head = text.split('\n').slice(0, 6);
  if (!head.some((line) => line.startsWith('Status:'))) problems.push(`${rel(file)} has no "Status:" line in its first six lines`);
  if (!/^## Known gaps\s*$/m.test(text)) problems.push(`${rel(file)} has no "## Known gaps" section`);
  if (/^```mermaid/m.test(text)) problems.push(`${rel(file)} contains a Mermaid block; draw it with diagram-design instead`);
}

// 4: relative links in every Markdown file of the workspace
const linkFiles = [...markdownFiles];
for (const name of ['README.md', 'CLAUDE.md']) {
  if (existsSync(join(root, name))) linkFiles.push(join(root, name));
}
for (const folder of ['prototypes', 'references', 'templates']) {
  if (existsSync(join(root, folder))) collect(join(root, folder), linkFiles);
}
const linkPattern = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
let linkCount = 0;
for (const file of linkFiles) {
  // Template files are skeletons: their links are relative to where they will be copied.
  if (rel(file).startsWith('templates') && !rel(file).endsWith('README.md')) continue;
  const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const match of text.matchAll(linkPattern)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    linkCount += 1;
    const path = resolve(dirname(file), decodeURIComponent(target.split('#')[0]));
    if (!existsSync(path)) problems.push(`${rel(file)} links to missing ${target}`);
  }
}

// 5: every prototype layer explains itself
const layers = join(root, 'prototypes', 'layers');
if (existsSync(layers)) {
  for (const name of readdirSync(layers).filter(visible)) {
    if (isDir(join(layers, name)) && !existsSync(join(layers, name, 'README.md'))) {
      problems.push(`prototypes/layers/${name}/ has no README.md`);
    }
  }
}

if (problems.length) {
  console.error(`check-docs: ${problems.length} problem(s)\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`check-docs: ok (${markdownFiles.length} documents under docs/, ${linkCount} relative links checked)`);
