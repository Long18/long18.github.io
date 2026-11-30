// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens: string = readFileSync("src/styles/tokens.css", "utf8");

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.(css|tsx?)$/.test(e.name) ? [`${dir}/${e.name}`] : [],
  );
}

describe("lineage tokens", () => {
  it("keep the v1–v3 palette in OKLCH, each citing its version", () => {
    for (const name of [
      "smoky-black",
      "eerie-black",
      "onyx",
      "jet",
      "orange-yellow",
      "vegas-gold",
      "bittersweet",
      "amber",
    ]) {
      expect(tokens).toMatch(new RegExp(`--lineage-${name}: oklch\\([^)]*\\); /\\* v[123]`));
    }
  });

  it("name the type of each version", () => {
    expect(tokens).toMatch(/--lineage-font-v1:\s*'Poppins'/);
    expect(tokens).toMatch(/--lineage-font-v3:\s*'Inter'/);
  });

  it("leave no --zero-* token in the styles or code", () => {
    const offenders = walk("src").filter((p) => /--(font-)?zero-/.test(readFileSync(p, "utf8") as string));
    expect(offenders).toEqual([]);
  });
});
