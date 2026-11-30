// Replaces archived literals with profile values, escaped for where each one sits:
// HTML text and attributes, JS string literals (v3 chunks and inline scripts) or JSON (v3 RSC payloads).

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const escapeHtml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const escapeJson = (text) => JSON.stringify(text).slice(1, -1);

// Valid inside '...', "..." and `...` literals, and never closes an inline <script>.
const escapeJs = (text) =>
  escapeJson(text).replaceAll("'", "\\'").replaceAll('`', '\\`').replaceAll('$', '\\$').replaceAll('<', '\\u003c');

// Inside webpack's `JSON.parse('…')`, the JSON sits in a single-quoted JS string: one more layer.
function insideJsonParse(text, index) {
  const start = text.lastIndexOf("JSON.parse('", index);
  return start >= 0 && !/(^|[^\\])(\\\\)*'/.test(text.slice(start + 12, index));
}

/**
 * How many string layers wrap the text at `index`: 1 for a plain literal, 2 for JSON inside a JS
 * string (v3's `__next_f` payloads and `JSON.parse` data), read from the backslashes before the
 * nearest double quote.
 * shortcut: assumes no escaped inner quote sits between that string's start and the literal; true for every mapped spot today, parse the literal if an archive breaks it.
 */
export function stringDepth(text, index) {
  const quote = text.lastIndexOf('"', index - 1);
  if (quote < 0) return 1;
  let slashes = 0;
  while (text[quote - 1 - slashes] === '\\') slashes += 1;
  const depth = Math.log2(slashes + 1) + 1;
  if (!Number.isInteger(depth)) throw new Error(`archive-substitute: unreadable string nesting at ${index}`);
  return depth + (insideJsonParse(text, index) ? 1 : 0);
}

// Minifiers write Latin-1 letters as `\xNN` (v3: "L\xea Nguyễn Th\xe0nh Long").
const minifiedJs = (text) => text.replace(/[\u0080-ÿ]/g, (c) => `\\x${c.charCodeAt(0).toString(16)}`);

function escapeFor(mode, value, depth) {
  if (mode === 'html') return escapeHtml(value);
  let out = value;
  for (let i = 1; i < depth; i += 1) out = escapeJson(out);
  return mode === 'js' ? escapeJs(out) : escapeJson(out).replaceAll('<', '\\u003c');
}

function scriptRanges(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map((m) => {
    const start = m.index + m[0].indexOf('>') + 1;
    return { start, end: start + m[2].length, mode: /json/i.test(m[1]) ? 'json' : 'js' };
  });
}

/** `kind` is the file's kind: 'html', 'js' or 'json'. Returns the text and how many values changed. */
export function substituteArchive(text, kind, replacements) {
  const rows = replacements.filter((row) => row.value !== row.old).sort((a, b) => b.old.length - a.old.length);
  if (rows.length === 0) return { text, count: 0 };
  const literal = (old) =>
    kind === 'js' && minifiedJs(old) !== old ? `(?:${escapeRegExp(old)}|${escapeRegExp(minifiedJs(old))})` : escapeRegExp(old);
  const pattern = new RegExp(
    rows.map((row) => `(${row.before ? `(?<=${row.before})` : ''}${literal(row.old)}${row.after ?? ''})`).join('|'),
    'g',
  );
  const scripts = kind === 'html' ? scriptRanges(text) : [];
  let count = 0;
  const out = text.replace(pattern, (...args) => {
    const index = args[rows.length + 1];
    const row = rows[args.slice(1, rows.length + 1).findIndex((group) => group !== undefined)];
    const script = scripts.find((range) => index >= range.start && index < range.end);
    const mode = kind === 'html' ? (script?.mode ?? 'html') : kind;
    count += 1;
    return escapeFor(mode, row.value, mode === 'html' ? 1 : stringDepth(text, index));
  });
  return { text: out, count };
}
