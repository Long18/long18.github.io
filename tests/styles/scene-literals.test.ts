// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Stages 1–4, their gate and the HUD read every colour from src/styles/scene-palette.ts or a CSS token (D47). */
const roots = [
  "src/engine/world/zero",
  "src/engine/world/sets/press-start",
  "src/engine/world/sets/player",
  "src/engine/world/sets/shipped",
  "src/engine/world/sets/stack",
  "src/engine/world/sets/timeline",
  "src/hud",
];

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : [],
  );
}

// a hex, an rgb()/hsl() string, or a GLSL vec3/vec4 made of three literal numbers
const literal = /#[0-9a-fA-F]{6}\b|0x[0-9a-fA-F]{6}\b|rgba?\(|hsla?\(|vec[34]\(\s*\d*\.?\d+\s*,\s*\d*\.?\d+\s*,\s*\d*\.?\d+\s*[,)]/;
// Rec. 601 luma weights are not a colour
const luma = /vec3\(0\.299, 0\.587, 0\.114\)/g;

describe("scene colours of stages 1–4", () => {
  it("live in the palette, not in the stage files", () => {
    const files = roots.flatMap(walk);
    expect(files.length).toBeGreaterThan(20);
    const offenders = files.filter((p) => literal.test((readFileSync(p, "utf8") as string).replace(luma, "")));
    expect(offenders).toEqual([]);
  });
});
