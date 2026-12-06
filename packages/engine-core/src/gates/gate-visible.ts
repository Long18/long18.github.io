const SHOW_AT = 0.95;
const HIDE_AT = 0.9;

export function gateVisible(prev: boolean, localProgress: number): boolean {
  if (localProgress > SHOW_AT) return true;
  if (localProgress < HIDE_AT) return false;
  return prev;
}
/**
 * The opening gate is a whole segment of its own with nothing to scroll, so its control shows at once;
 * an end-of-stage gate shows past 95% local progress and hides below 90%.
 */
export function segmentGateVisible(
  kind: 'gate' | 'stage' | undefined,
  prev: boolean,
  localProgress: number,
): boolean {
  if (kind === 'gate') return true;
  return gateVisible(prev, localProgress);
}
