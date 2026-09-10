/** Ring path length for viewBox radius 46 (prototype gate). */
export const GATE_RING_CIRCUMFERENCE = 289.03;

export function gateRingDashOffset(holdProgress: number): number {
  const clamped = Math.min(1, Math.max(0, holdProgress));
  return GATE_RING_CIRCUMFERENCE * (1 - clamped);
}