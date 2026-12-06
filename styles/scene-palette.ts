/** Scene colour palette — single source of truth for all world colours. */
export const SCENE_COLOURS = {
  // Paper / background
  inkPaper: 0xf4f3ef,
  inkWhite: 0xffffff,
  inkBlack: 0x1a1a1a,
  inkSkin: 0xf5d8c8,
  inkSignal: 0xe53935,

  // Player / Zero stages
  playerSkyTop: 0xffe8a0,
  playerSkyHorizon: 0xffd47a,
  playerGlow: 0xffcc00,
  playerCoinSide: 0xffd700,
  playerGrass: 0x4caf50,
  playerLine: 0x8d6e63,

  // Jelly actors
  inkJellyYellow: 0xffd93d,
  inkJellyBlue: 0x6bcbff,
  inkJellyRed: 0xff6b6b,

  // Press Start
  pressStartDeep: 0x1a1a2e,
  pressStartMid: 0x16213e,
  pressStartGlow: 0x0f3460,
  pressStartLight: 0xe94560,

  // Shipped
  shippedGlass: 0x88ccff,
  shippedShard: 0xffaa44,
  shippedGate: 0xff6f00,
  shippedHall: 0x263238,

  // Stack
  stackEmber: 0xff5522,
  stackCoin: 0xffdd44,
  stackBurn: 0xff3311,

  // Timeline
  timelineCloud: 0xaaaacc,

  // Explore
  exploreTerrain: 0x88aa66,
  exploreRoad: 0x665544,
  exploreBuilding: 0x998877,
  exploreSea: 0x006064,
  exploreShallows: 0x00838f,
  exploreFoam: 0xe0f7fa,
  exploreIslandTop: 0x8d6e63,
  exploreBeach: 0xf5f5dc,
  exploreSand: 0xc2b280,
  exploreWood: 0x8d6e63,
  exploreWoodDark: 0x5d4037,
  exploreTrunk: 0x4e342e,
  exploreStone: 0x78909c,
  exploreMountain: 0x546e7a,
  exploreWallCream: 0xfaf0e6,
  exploreCreamLight: 0xfff8e7,
  exploreBlade: 0xb0bec5,
  exploreGlass: 0xb3e5fc,
  exploreGreen: 0x66bb6a,
  exploreFoliage: 0x388e3c,
  exploreFoliageLight: 0x81c784,
  exploreFoliageDark: 0x1b5e20,
  exploreWallTan: 0xd7ccc8,
  exploreHillPale: 0xa5d6a7,
  exploreHill: 0x66bb6a,
  exploreHillDeep: 0x2e7d32,
  explorePadGreen: 0x4caf50,
  explorePadBlue: 0x2196f3,

  // UI
  uiAccent: 0x0066ff,
  uiMuted: 0x888888,
} as const;

export type SceneColour = keyof typeof SCENE_COLOURS;

/** Convert a named colour to a hex number. */
export function sceneHex(name: SceneColour): number {
  return SCENE_COLOURS[name];
}

/** Convert a named colour to [r, g, b] floats 0..1 for three.js. */
export function sceneRgb(name: SceneColour): [number, number, number] {
  const hex = SCENE_COLOURS[name];
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

/** Convert a named colour to [r, g, b] ints 0..255 for textures. */
export function sceneRgb255(name: SceneColour): [number, number, number] {
  const hex = SCENE_COLOURS[name];
  return [(hex >> 16) & 0xff, (hex >> 8) & 0xff, hex & 0xff];
}