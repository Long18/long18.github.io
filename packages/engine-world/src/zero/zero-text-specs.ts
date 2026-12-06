/*
 * The stage lines in Zero University's text layout (D47): each slot keeps Zero's width as a share of the layout reference,
 * anchor and local scroll window, and draws the owner's site text `stage.<stage>.<key>` instead of Zero's sprite. The
 * comment on each slot names the Zero line it replaces.
 */
export type TextAnchor = 'c' | 'tl' | 'bl' | 'br';
export type TextLine = { key: string; base: number; anchor: TextAnchor; from: number; to: number };

export const STAGE1_TEXTS: readonly TextLine[] = [
  { key: 'headline', base: 0.4, anchor: 'c', from: 0, to: 0.02 }, // You Believed
  { key: 'beat-1', base: 0.25, anchor: 'tl', from: 0.2, to: 0.6 }, // College would
  { key: 'beat-2', base: 0.17, anchor: 'br', from: 0.3, to: 0.6 }, // land You
  { key: 'beat-3', base: 0.175, anchor: 'c', from: 0.6, to: 0.95 }, // a JOB
];

export const STAGE2_TEXTS: readonly TextLine[] = [
  { key: 'headline', base: 0.4, anchor: 'c', from: 0, to: 0.2 }, // That's Bullsh*t
];

export const STAGE3_TEXTS: readonly TextLine[] = [
  { key: 'headline', base: 0.25, anchor: 'bl', from: 0.05, to: 0.3 }, // University sells
  { key: 'subtitle', base: 0.4, anchor: 'c', from: 0.3, to: 0.4 }, // Paper,
  { key: 'card-eyebrow', base: 0.25, anchor: 'tl', from: 0.4, to: 0.6 }, // but Companies
  { key: 'beat-1', base: 0.25, anchor: 'br', from: 0.5, to: 0.6 }, // want Someone
  { key: 'beat-2', base: 0.25, anchor: 'c', from: 0.6, to: 0.7 }, // who can do the
  { key: 'beat-3', base: 0.38, anchor: 'c', from: 0.7, to: 0.8 }, // Job
  { key: 'beat-4', base: 0.38, anchor: 'c', from: 0.8, to: 0.87 }, // see the Disconnect
  { key: 'beat-5', base: 0.25, anchor: 'tl', from: 0.87, to: 0.99 }, // and that's Why
  { key: 'beat-6', base: 0.25, anchor: 'br', from: 0.93, to: 0.99 }, // we had to Exist
];

export const STAGE4_TEXTS: readonly TextLine[] = [
  { key: 'headline', base: 0.35, anchor: 'c', from: 0, to: 0.1 }, // Introducing
  { key: 'subtitle', base: 0.35, anchor: 'c', from: 0.1, to: 0.3 }, // zero
  { key: 'beat-1', base: 0.35, anchor: 'c', from: 0.3, to: 0.4 }, // where WORK gets Real
  { key: 'beat-2', base: 0.35, anchor: 'c', from: 0.4, to: 0.5 }, // Real projects from companies
  { key: 'beat-3', base: 0.35, anchor: 'c', from: 0.5, to: 0.6 }, // Real tools that teams use everyday
  { key: 'beat-4', base: 0.35, anchor: 'c', from: 0.6, to: 0.7 }, // Real skills that employers need
  { key: 'beat-5', base: 0.35, anchor: 'c', from: 0.7, to: 0.8 }, // GET Hired into
  { key: 'beat-6', base: 0.35, anchor: 'c', from: 0.8, to: 0.9 }, // world's most in-demand Careers
];
