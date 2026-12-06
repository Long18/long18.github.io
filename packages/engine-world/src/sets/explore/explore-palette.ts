import { SCENE_COLOURS as C } from '@long18/styles/scene-palette';

/** Ink-on-paper palette for the Explore map; zone colours come from the data. */
export const INK = C.inkBlack;
export const PAPER = C.inkPaper;
export const WHITE = C.inkWhite;
export const YELLOW = C.inkAccent;
export const RED = C.inkSignal;
export const JELLY_YELLOW = C.inkJellyYellow;
export const JELLY_BLUE = C.inkJellyBlue;
export const JELLY_RED = C.inkJellyRed;

export const SEA = C.exploreSea;
export const SHALLOWS = C.exploreShallows;
export const FOAM = C.exploreFoam;
export const ISLAND_TOP = C.exploreIslandTop;
export const BEACH = C.exploreBeach;
export const SAND = C.exploreSand;
export const ROAD = C.exploreRoad;
export const WOOD = C.exploreWood;
export const WOOD_DARK = C.exploreWoodDark;
export const TRUNK = C.exploreTrunk;
export const STONE = C.exploreStone;
export const MOUNTAIN = C.exploreMountain;
export const CREAM = C.exploreWallCream;
export const CREAM_LIGHT = C.exploreCreamLight;
export const BLADE = C.exploreBlade;
export const GLASS = C.exploreGlass;
export const GREEN = C.exploreGreen;

export const FOLIAGE = [C.exploreFoliage, C.exploreFoliageLight, C.exploreFoliageDark];
export const WALLS = [PAPER, CREAM, C.exploreWallTan];
export const ROOFS = [JELLY_RED, JELLY_BLUE, JELLY_YELLOW];
export const BLOOMS = [JELLY_YELLOW, JELLY_RED, PAPER, JELLY_BLUE];
export const HILLS = [C.exploreHillPale, C.exploreHill, C.exploreHillDeep];
export const PADS = [C.explorePadGreen, C.explorePadBlue];

/** Pin accent per project category slug (game / web / app / tool). */
export const CATEGORY_ACCENT: Record<string, number | string> = {
  game: JELLY_RED,
  web: JELLY_BLUE,
  app: JELLY_YELLOW,
  tool: GREEN,
};
export const ACCENT_FALLBACK = STONE;
