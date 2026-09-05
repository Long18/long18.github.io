const SHOW_AT = 0.95;
const HIDE_AT = 0.9;

export function gateVisible(prev: boolean, localProgress: number): boolean {
  if (localProgress > SHOW_AT) return true;
  if (localProgress < HIDE_AT) return false;
  return prev;
}