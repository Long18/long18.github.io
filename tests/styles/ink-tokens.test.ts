// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens: string = readFileSync("src/styles/tokens.css", "utf8");

describe("ink tokens", () => {
  it("defines the ink border, hard shadows and radii", () => {
    expect(tokens).toMatch(/--border-ink:\s*2px solid var\(--color-ink\);/);
    expect(tokens).toMatch(/--shadow-hard:\s*4px 4px 0 var\(--color-ink\);/);
    expect(tokens).toMatch(
      /--shadow-hard-pressed:\s*1px 1px 0 var\(--color-ink\);/,
    );
    expect(tokens).toMatch(/--radius-card:\s*16px;/);
    expect(tokens).toMatch(/--radius-pill:\s*999px;/);
  });

  it("keeps accent borders at 3:1 on paper", () => {
    expect(tokens).toMatch(/--color-accent-strong:\s*oklch\(0\.55 0\.12 75\)/);
  });

  it("no longer defines the dark glass HUD tokens", () => {
    expect(tokens).not.toContain("--hud-surface:");
    expect(tokens).not.toContain("--hud-blur:");
  });

  it("frames project images in ink with no colour filter", () => {
    const css: string = readFileSync("src/styles/ink.css", "utf8");
    const rule = /\.ink-photo\s*\{([^}]*)\}/.exec(css)![1]!;
    expect(rule).not.toContain("filter");
    expect(rule).toContain("box-shadow: var(--shadow-hard)");
  });
});
