// Heuristic: finds `new X(` and `.clone()` inside frame-loop bodies (update, scrub, tick, useFrame).
// CLAUDE.md: "Nothing is created inside the frame loop". Used by the warn-only edit hook in .claude/hooks/.

const FRAME_START = /(?<![.\w])(update|scrub|tick)\s*(?::\s*)?\(|\b(useFrame)\s*\(\s*\(/g;
const ALLOC = /\bnew\s+[A-Z][\w.]*\s*[<(]|\.clone\(\)/g;

/** Index just past the bracket that closes the one at `open`, or -1. */
function closeOf(source, open) {
  const pair = { '(': ')', '{': '}' }[source[open]];
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === source[open]) depth += 1;
    else if (source[i] === pair && --depth === 0) return i + 1;
  }
  return -1;
}

/** Start of the `{` body after a parameter list ending at `from`, or -1 for calls and declarations. */
function bodyStart(source, from) {
  const rest = source.slice(from);
  const head = /^\s*(?::\s*[^{;=,)]+?)?\s*(=>\s*)?\{/.exec(rest);
  return head ? from + head[0].length - 1 : -1;
}

/**
 * @param {string} source
 * @returns {{ line: number, frame: string, text: string }[]}
 */
export function findFrameLoopAllocations(source) {
  const found = [];
  for (const match of source.matchAll(FRAME_START)) {
    const open = match.index + match[0].length - 1;
    const paramsEnd = closeOf(source, open);
    if (paramsEnd < 0) continue;
    const start = bodyStart(source, paramsEnd);
    const end = start < 0 ? -1 : closeOf(source, start);
    if (end < 0) continue;
    for (const alloc of source.slice(start, end).matchAll(ALLOC)) {
      const at = start + alloc.index;
      found.push({
        line: source.slice(0, at).split('\n').length,
        frame: match[1] ?? match[2],
        text: alloc[0].replace(/\s+/g, ' ').replace(/ ([<(])$/, '$1'),
      });
    }
  }
  return found;
}
