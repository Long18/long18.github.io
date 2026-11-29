/**
 * Scene colours for `three`, which cannot read CSS variables. Each key mirrors a `--scene-<kebab-key>`
 * token in src/styles/tokens.css as sRGB hex; tests/styles/scene-palette.test.ts keeps them equal.
 * Add the token first, then the key here. Nothing under src/engine writes a colour literal itself.
 */
export const SCENE_COLOURS = {
  // explore, cards, ink, effects
  inkBlack: '#14140f',
  inkPaper: '#f4f3ef',
  inkWhite: '#ffffff',
  inkAccent: '#f2c31a',
  inkSignal: '#c0342a',
  inkJellyYellow: '#f6cf6b',
  inkJellyBlue: '#6b8fae',
  inkJellyRed: '#c64a3a',
  inkSkin: '#e3ac8c',
  exploreSea: '#cfe4ee',
  exploreShallows: '#e2eef3',
  exploreFoam: '#fbfaf6',
  exploreIslandTop: '#e4dcc0',
  exploreBeach: '#f0e6c4',
  exploreSand: '#ece3c6',
  exploreRoad: '#fffdf4',
  exploreWood: '#b98d5b',
  exploreWoodDark: '#8a6a42',
  exploreTrunk: '#9a7650',
  exploreStone: '#c9c5b8',
  exploreMountain: '#b3ad96',
  exploreFoliage: '#7fae7a',
  exploreFoliageLight: '#9bc784',
  exploreFoliageDark: '#659a6f',
  exploreWallCream: '#f6e9c2',
  exploreWallTan: '#e9dcc5',
  exploreCreamLight: '#fbf1c9',
  exploreBlade: '#fbf5e3',
  exploreGlass: '#bfe0ee',
  exploreGreen: '#8db48a',
  exploreHillPale: '#c9cfa4',
  exploreHill: '#a9c58a',
  exploreHillDeep: '#8db27a',
  explorePadGreen: '#9cc79a',
  explorePadBlue: '#bcd9ea',
  exploreZoneMeadow: '#e8f4e0',
  exploreZoneVillage: '#f5e6c8',
  exploreZoneLake: '#c8e0f5',
  exploreZoneHills: '#ddd8c8',
} as const satisfies Record<string, `#${string}`>;

export type SceneColour = keyof typeof SCENE_COLOURS;

/** `--scene-*` name for a key: `hallRed` → `--scene-hall-red`. */
export function sceneToken(key: string): string {
  return `--scene-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}
