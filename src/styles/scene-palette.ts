/**
 * Scene colours for `three`, which cannot read CSS variables. Each key mirrors a `--scene-<kebab-key>`
 * token in src/styles/tokens.css as sRGB hex; tests/styles/scene-palette.test.ts keeps them equal.
 * Add the token first, then the key here. Nothing under src/engine writes a colour literal itself.
 */
export const SCENE_COLOURS = {} as const satisfies Record<string, `#${string}`>;

export type SceneColour = keyof typeof SCENE_COLOURS;

/** `--scene-*` name for a key: `hallRed` → `--scene-hall-red`. */
export function sceneToken(key: string): string {
  return `--scene-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}
