/** GLSL snippets for scene colours — used in shaders via template literal. */
import { sceneRgb } from './scene-palette';

const fmt = (c: [number, number, number]) => `${c[0].toFixed(3)}, ${c[1].toFixed(3)}, ${c[2].toFixed(3)}`;

// Paper / background
const inkPaper = fmt(sceneRgb('inkPaper'));
const inkWhite = fmt(sceneRgb('inkWhite'));
const inkBlack = fmt(sceneRgb('inkBlack'));
const inkSkin = fmt(sceneRgb('inkSkin'));
const inkSignal = fmt(sceneRgb('inkSignal'));
const inkAccent = fmt(sceneRgb('inkAccent'));

// Player / Zero stages
const playerSkyTop = fmt(sceneRgb('playerSkyTop'));
const playerSkyHorizon = fmt(sceneRgb('playerSkyHorizon'));
const playerGlow = fmt(sceneRgb('playerGlow'));
const playerCoinSide = fmt(sceneRgb('playerCoinSide'));
const playerGrass = fmt(sceneRgb('playerGrass'));
const playerLine = fmt(sceneRgb('playerLine'));
const playerPortalTip = fmt(sceneRgb('playerPortalTip'));
const playerPortalChar = fmt(sceneRgb('playerPortalChar'));

// Jelly actors
const inkJellyYellow = fmt(sceneRgb('inkJellyYellow'));
const inkJellyBlue = fmt(sceneRgb('inkJellyBlue'));
const inkJellyRed = fmt(sceneRgb('inkJellyRed'));

// Press Start
const pressStartDeep = fmt(sceneRgb('pressStartDeep'));
const pressStartMid = fmt(sceneRgb('pressStartMid'));
const pressStartGlow = fmt(sceneRgb('pressStartGlow'));
const pressStartLight = fmt(sceneRgb('pressStartLight'));

// Shipped
const shippedGlass = fmt(sceneRgb('shippedGlass'));
const shippedShard = fmt(sceneRgb('shippedShard'));
const shippedGate = fmt(sceneRgb('shippedGate'));
const shippedHall = fmt(sceneRgb('shippedHall'));
const shippedLine = fmt(sceneRgb('shippedLine'));

// Stack
const stackEmber = fmt(sceneRgb('stackEmber'));
const stackEmberTip = fmt(sceneRgb('stackEmberTip'));
const stackCoin = fmt(sceneRgb('stackCoin'));
const stackCoinPaper = fmt(sceneRgb('stackCoinPaper'));
const stackCoinInk = fmt(sceneRgb('stackCoinInk'));
const stackBurn = fmt(sceneRgb('stackBurn'));
const stackSkyTop = fmt(sceneRgb('stackSkyTop'));
const stackSkyMid = fmt(sceneRgb('stackSkyMid'));
const stackSkyDeep = fmt(sceneRgb('stackSkyDeep'));
const stackGlow = fmt(sceneRgb('stackGlow'));
const stackShadow = fmt(sceneRgb('stackShadow'));
const stackTunnelExit = fmt(sceneRgb('stackTunnelExit'));
const stackTunnelEmissive = fmt(sceneRgb('stackTunnelEmissive'));
const stackTunnelLight = fmt(sceneRgb('stackTunnelLight'));

// Timeline
const timelineCloud = fmt(sceneRgb('timelineCloud'));
const timelineLine = fmt(sceneRgb('timelineLine'));

// Explore
const exploreTerrain = fmt(sceneRgb('exploreTerrain'));
const exploreRoad = fmt(sceneRgb('exploreRoad'));
const exploreBuilding = fmt(sceneRgb('exploreBuilding'));
const exploreSea = fmt(sceneRgb('exploreSea'));
const exploreShallows = fmt(sceneRgb('exploreShallows'));
const exploreFoam = fmt(sceneRgb('exploreFoam'));
const exploreIslandTop = fmt(sceneRgb('exploreIslandTop'));
const exploreBeach = fmt(sceneRgb('exploreBeach'));
const exploreSand = fmt(sceneRgb('exploreSand'));
const exploreWood = fmt(sceneRgb('exploreWood'));
const exploreWoodDark = fmt(sceneRgb('exploreWoodDark'));
const exploreTrunk = fmt(sceneRgb('exploreTrunk'));
const exploreStone = fmt(sceneRgb('exploreStone'));
const exploreMountain = fmt(sceneRgb('exploreMountain'));
const exploreWallCream = fmt(sceneRgb('exploreWallCream'));
const exploreCreamLight = fmt(sceneRgb('exploreCreamLight'));
const exploreBlade = fmt(sceneRgb('exploreBlade'));
const exploreGlass = fmt(sceneRgb('exploreGlass'));
const exploreGreen = fmt(sceneRgb('exploreGreen'));
const exploreFoliage = fmt(sceneRgb('exploreFoliage'));
const exploreFoliageLight = fmt(sceneRgb('exploreFoliageLight'));
const exploreFoliageDark = fmt(sceneRgb('exploreFoliageDark'));
const exploreWallTan = fmt(sceneRgb('exploreWallTan'));
const exploreHillPale = fmt(sceneRgb('exploreHillPale'));
const exploreHill = fmt(sceneRgb('exploreHill'));
const exploreHillDeep = fmt(sceneRgb('exploreHillDeep'));
const explorePadGreen = fmt(sceneRgb('explorePadGreen'));
const explorePadBlue = fmt(sceneRgb('explorePadBlue'));

// UI
const uiAccent = fmt(sceneRgb('uiAccent'));
const uiMuted = fmt(sceneRgb('uiMuted'));

/** Map from colour name to GLSL vec3 string. */
export const SCENE_GLSL: Record<string, string> = {
  inkPaper,
  inkWhite,
  inkBlack,
  inkSkin,
  inkSignal,
  inkAccent,
  playerSkyTop,
  playerSkyHorizon,
  playerGlow,
  playerCoinSide,
  playerGrass,
  playerLine,
  playerPortalTip,
  playerPortalChar,
  inkJellyYellow,
  inkJellyBlue,
  inkJellyRed,
  pressStartDeep,
  pressStartMid,
  pressStartGlow,
  pressStartLight,
  shippedGlass,
  shippedShard,
  shippedGate,
  shippedHall,
  shippedLine,
  stackEmber,
  stackEmberTip,
  stackCoin,
  stackCoinPaper,
  stackCoinInk,
  stackBurn,
  stackSkyTop,
  stackSkyMid,
  stackSkyDeep,
  stackGlow,
  stackShadow,
  stackTunnelExit,
  stackTunnelEmissive,
  stackTunnelLight,
  timelineCloud,
  timelineLine,
  exploreTerrain,
  exploreRoad,
  exploreBuilding,
  exploreSea,
  exploreShallows,
  exploreFoam,
  exploreIslandTop,
  exploreBeach,
  exploreSand,
  exploreWood,
  exploreWoodDark,
  exploreTrunk,
  exploreStone,
  exploreMountain,
  exploreWallCream,
  exploreCreamLight,
  exploreBlade,
  exploreGlass,
  exploreGreen,
  exploreFoliage,
  exploreFoliageLight,
  exploreFoliageDark,
  exploreWallTan,
  exploreHillPale,
  exploreHill,
  exploreHillDeep,
  explorePadGreen,
  explorePadBlue,
  uiAccent,
  uiMuted,
};

/** Get a GLSL vec3 string for a scene colour. */
export function sceneGlsl(name: string): string {
  return SCENE_GLSL[name] ?? '0.0, 0.0, 0.0';
}

/** Re-export sceneRgb for use in TypeScript (not GLSL). */
export { sceneRgb, sceneRgb255 } from './scene-palette';