// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { SCENE_COLOURS, sceneToken } from "../../src/styles/scene-palette";

const tokens: string = readFileSync("src/styles/scene-tokens.css", "utf8");

describe("scene palette", () => {
  it("names tokens in kebab case", () => {
    expect(sceneToken("hallRed")).toBe("--scene-hall-red");
  });

  it("mirrors every --scene-* token in scene-tokens.css", () => {
    const declared = Object.fromEntries(
      [...tokens.matchAll(/(--scene-[a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]!.toLowerCase()]),
    );
    const mirrored = Object.fromEntries(
      Object.entries(SCENE_COLOURS).map(([key, hex]) => [sceneToken(key), (hex as string).toLowerCase()]),
    );
    expect(mirrored).toEqual(declared);
  });
});
