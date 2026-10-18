const STAGE_ORDER = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'] as const;

/** The stage after `current`, or null at the end. */
export function nextStageViewId(current: string): string | null {
  const i = STAGE_ORDER.indexOf(current as (typeof STAGE_ORDER)[number]);
  return i < 0 || i >= STAGE_ORDER.length - 1 ? null : STAGE_ORDER[i + 1]!;
}
