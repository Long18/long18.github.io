/** Ink-on-paper palette for the Explore map; zone colours come from the data. */
export const INK = '#14140f';
export const PAPER = '#f4f3ef';
export const YELLOW = '#f2c31a';
export const RED = '#c0342a';
export const JELLY_YELLOW = '#f6cf6b';
export const JELLY_BLUE = '#6b8fae';
export const JELLY_RED = '#c64a3a';

export const SEA = '#cfe4ee';
export const FOAM = '#fbfaf6';
export const ISLAND_TOP = '#e4dcc0';
export const BEACH = '#f0e6c4';
export const SAND = '#ece3c6';
export const WOOD = '#b98d5b';
export const STONE = '#c9c5b8';

export const FOLIAGE = ['#7fae7a', '#9bc784', '#659a6f'];
export const WALLS = ['#f4f3ef', '#f6e9c2', '#e9dcc5'];
export const ROOFS = [JELLY_RED, JELLY_BLUE, JELLY_YELLOW];
export const BLOOMS = [JELLY_YELLOW, JELLY_RED, PAPER, JELLY_BLUE];

/** Pin accent per project category slug (game / web / app / tool). */
export const CATEGORY_ACCENT: Record<string, string> = {
  game: JELLY_RED,
  web: JELLY_BLUE,
  app: JELLY_YELLOW,
  tool: '#8db48a',
};
export const ACCENT_FALLBACK = '#c9c5b8';
