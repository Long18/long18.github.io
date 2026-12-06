// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** A raw --duration-*, --size-*, or --ease-* token value written in code instead of read from a token mirror (D38). */
export const MOTION_LITERAL = /['"`](?:--duration-|--size-|--ease-|--easing-)[^'"`]+['"`]|\b\d+ms\b|(?<!\[)\b(?:48|32|8)\s*rem\b(?!])|\b560px\b|cubic-bezier\([^)]+\)/;

/** The mirrors of tokens.css that `three` and timers read; they are the one place a literal belongs. */
const OWNERS = new Set(["src/motion/durations.ts", "src/motion/ease.ts"]);

/**
 * Files that still hold motion literals: none since D38 added token guards.
 * Never grow it: move a duration into durations.ts, an ease into ease.ts, a size into a future sizes.ts.
 * Exception: use-drift.ts uses a media query (max-width: 48rem) which cannot read CSS custom properties.
 */
const ALLOWED = new Set(["src/plain/project/use-drift.ts"]);

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : [],
  );
}

/** Comments may name a token (the token's value, a reference); only code counts. */
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

const holders = walk("src")
  .filter((path) => !OWNERS.has(path))
  .filter((path) => MOTION_LITERAL.test(code(readFileSync(path, "utf8") as string)));

describe("motion literals in code", () => {
  it("catches each form of literal and ignores comments", () => {
    for (const hit of [
      "'--duration-fly'",
      "style: '--duration-fly'",
      "3200ms",
      "720ms",
      "150ms",
      "'48rem'",
      "maxWidth: '32rem'",
      "8rem",
      "560px",
      "cubic-bezier(0.22, 1, 0.36, 1)",
      "cubic-bezier(0.65, 0, 0.35, 1)",
    ])
      expect(MOTION_LITERAL.test(hit), hit).toBe(true);
    for (const miss of [
      "href='#main'",
      "var(--duration-fly)",
      "var(--size-admin-modal)",
      "var(--ease-out)",
      "0x10",
      "'#1'",
    ])
      expect(MOTION_LITERAL.test(miss), miss).toBe(false);
    // Media queries contain raw values but are allowed (CSS can't use custom properties there)
    expect(MOTION_LITERAL.test("matchMedia('(max-width: 48rem)')")).toBe(true);
    expect(MOTION_LITERAL.test(code("// duration 3200ms\n/* cubic-bezier(0.22, 1, 0.36, 1) */ const a = 1;"))).toBe(false);
  });

  it("live only in the token mirrors and the allowlist", () => {
    expect(holders.filter((path) => !ALLOWED.has(path))).toEqual([]);
  });

  it("keeps the allowlist exact, so a cleaned file leaves it", () => {
    expect([...ALLOWED].filter((path) => !holders.includes(path))).toEqual([]);
  });
});
