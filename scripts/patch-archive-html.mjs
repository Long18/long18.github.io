import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');

const archiveHead = `
    <meta name="robots" content="noindex" />
    <style>
      .archive-back {
        position: fixed;
        z-index: 99999;
        top: 8px;
        left: 8px;
        padding: 8px 12px;
        background: #14140f;
        color: #f4f3ef;
        font: 14px system-ui, sans-serif;
        border-radius: 8px;
        text-decoration: none;
        opacity: 0.92;
      }
      .archive-back:hover {
        opacity: 1;
      }
    </style>
`;

const archiveBackLink =
  '<a class="archive-back" href="/">← Current site (v4)</a>';

async function patchHtml(filePath) {
  let html = await readFile(filePath, 'utf8');
  if (html.includes('archive-back')) {
    return false;
  }
  if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, `${archiveHead}  </head>`);
  } else if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (m) => `${m}${archiveHead}`);
  }
  if (/<body[^>]*>/i.test(html)) {
    html = html.replace(/<body[^>]*>/i, (m) => `${m}\n${archiveBackLink}`);
  }
  await writeFile(filePath, html);
  return true;
}

const targets = [
  join(root, 'public', 'archive', 'v1', 'index.html'),
  join(root, 'public', 'archive', 'v1', 'index-2.html'),
  join(root, 'public', 'archive', 'v2', 'index.html'),
];

let patched = 0;
for (const filePath of targets) {
  if (await patchHtml(filePath)) {
    patched += 1;
  }
}
console.log(`patch-archive-html: ${patched} files patched`);