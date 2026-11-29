// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** A hex, 0xRRGGBB or rgb/hsl/oklch colour written in code instead of read from a token (D48). */
export const COLOUR_LITERAL = /['"`]#[0-9a-fA-F]{3,8}['"`]|#[0-9a-fA-F]{6}\b|\b0x[0-9a-fA-F]{6}\b|\b(?:rgba?|hsla?|oklch)\(/;

/** The mirrors of tokens.css that `three` and timers read; they are the one place a literal belongs. */
const OWNERS = new Set(["src/styles/scene-palette.ts", "src/motion/ease.ts"]);

/**
 * Files that still hold colour literals. Shrink this list, never grow it: move a colour into
 * tokens.css and SCENE_COLOURS instead. These are the Zero and stage 1-4 sets and the HUD,
 * recoloured on their own branch; the list is cut down once that branch merges.
 */
const ALLOWED = new Set([
  "src/engine/world/sets/player/player-coins.ts",
  "src/engine/world/sets/player/player-set.ts",
  "src/engine/world/sets/press-start/press-start-set.ts",
  "src/engine/world/sets/shipped/shipped-gate.ts",
  "src/engine/world/sets/shipped/shipped-set.ts",
  "src/engine/world/sets/shipped/shipped-shards.ts",
  "src/engine/world/sets/stack/stack-coin-mesh.ts",
  "src/engine/world/sets/stack/stack-set.ts",
  "src/engine/world/sets/stack/stack-tunnel-shader.ts",
  "src/engine/world/sets/stack/stack-tunnel.ts",
  "src/engine/world/sets/timeline/timeline-set.ts",
  "src/hud/zero-frost.ts",
  "src/hud/zero-ring.ts",
]);

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : [],
  );
}

/** Comments may name a colour (the token's hex, a reference); only code counts. */
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

const holders = walk("src")
  .filter((path) => !OWNERS.has(path))
  .filter((path) => COLOUR_LITERAL.test(code(readFileSync(path, "utf8") as string)));

describe("colour literals in code", () => {
  it("catches each form of literal and ignores comments", () => {
    for (const hit of ["'#fff'", "color: '#14140f'", "0xf4f3ef", "rgb(0 0 0)", "rgba(0,0,0,0.5)", "oklch(0.5 0 0)"])
      expect(COLOUR_LITERAL.test(hit), hit).toBe(true);
    for (const miss of ["href='#main'", "0x10", "'#1'"]) expect(COLOUR_LITERAL.test(miss), miss).toBe(false);
    expect(COLOUR_LITERAL.test(code("// emissive #9db9a5\n/* #14140f */ const a = 1;"))).toBe(false);
  });

  it("live only in the token mirrors and the allowlist", () => {
    expect(holders.filter((path) => !ALLOWED.has(path))).toEqual([]);
  });

  it("keeps the allowlist exact, so a cleaned file leaves it", () => {
    expect([...ALLOWED].filter((path) => !holders.includes(path))).toEqual([]);
  });
});
