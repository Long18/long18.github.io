/*
 * Zero University's text sprites per stage, from the original page: rect in `texts.ktx2` (2048 space, y from the top; `rot`
 * means the text is stored turned 90 degrees), width as a share of the layout reference, anchor, and the local scroll window.
 */
export type TextAnchor = 'c' | 'tl' | 'bl' | 'br';
export type TextSprite = { rect: readonly [number, number, number, number]; rot?: boolean; base: number; anchor: TextAnchor; from: number; to: number };

export const STAGE1_TEXTS: readonly TextSprite[] = [
  { rect: [0, 0, 775.26, 371.64], base: 0.4, anchor: 'c', from: 0, to: 0.02 }, // You Believed
  { rect: [1703.34, 0, 557.46, 341.94], rot: true, base: 0.25, anchor: 'tl', from: 0.2, to: 0.6 }, // College would
  { rect: [0, 558.45, 257.05, 185.82], base: 0.17, anchor: 'br', from: 0.3, to: 0.6 }, // land You
  { rect: [1388.64, 0, 557.46, 314.15], rot: true, base: 0.175, anchor: 'c', from: 0.6, to: 0.95 }, // a JOB
];

export const STAGE2_TEXTS: readonly TextSprite[] = [
  { rect: [1092.93, 558.45, 945.23, 371.64], base: 0.4, anchor: 'c', from: 0, to: 0.2 }, // That's Bullsh*t
];

export const STAGE3_TEXTS: readonly TextSprite[] = [
  { rect: [0, 371.64, 365.21, 186.82], base: 0.25, anchor: 'bl', from: 0.05, to: 0.3 }, // University sells
  { rect: [505.51, 604.41, 594.62, 355.65], base: 0.4, anchor: 'c', from: 0.3, to: 0.4 }, // Paper,
  { rect: [363.64, 371.64, 337.74, 186.82], base: 0.25, anchor: 'tl', from: 0.4, to: 0.6 }, // but Companies
  { rect: [0, 1023, 482.83, 168.84], base: 0.25, anchor: 'br', from: 0.5, to: 0.6 }, // want Someone
  { rect: [0, 744.27, 472.68, 278.73], base: 0.25, anchor: 'c', from: 0.6, to: 0.7 }, // who can do the
  { rect: [775.24, 0, 521.92, 325.68], base: 0.38, anchor: 'c', from: 0.7, to: 0.8 }, // Job
  { rect: [771, 1542, 667, 221], base: 0.38, anchor: 'c', from: 0.8, to: 0.87 }, // see the Disconnect
  { rect: [700.32, 371.64, 331.52, 232.77], base: 0.25, anchor: 'tl', from: 0.87, to: 0.99 }, // and that's Why
  { rect: [1030.99, 325.68, 334.61, 232.77], base: 0.25, anchor: 'br', from: 0.93, to: 0.99 }, // we had to Exist
];

export const STAGE4_TEXTS: readonly TextSprite[] = [
  { rect: [483.53, 960.06, 622.09, 175.83], base: 0.35, anchor: 'c', from: 0, to: 0.1 }, // Introducing
  { rect: [1083.94, 1769.27, 963.5, 278.73], base: 0.35, anchor: 'c', from: 0.1, to: 0.3 }, // zero
  { rect: [0, 1192.84, 579.84, 361.65], base: 0.35, anchor: 'c', from: 0.3, to: 0.4 }, // where WORK gets Real
  { rect: [1313.72, 1281.75, 734.56, 336.67], base: 0.35, anchor: 'c', from: 0.4, to: 0.5 }, // Real projects from companies
  { rect: [581.43, 1135.89, 732.38, 335.67], base: 0.35, anchor: 'c', from: 0.5, to: 0.6 }, // Real tools that teams use everyday
  { rect: [1240.79, 930.09, 803.79, 351.66], base: 0.35, anchor: 'c', from: 0.6, to: 0.7 }, // Real skills that employers need
  { rect: [0, 1848.2, 750.18, 199.8], base: 0.35, anchor: 'c', from: 0.7, to: 0.8 }, // GET Hired into
  { rect: [0, 1555.48, 769.93, 292.71], base: 0.35, anchor: 'c', from: 0.8, to: 0.9 }, // world's most in-demand Careers
];
