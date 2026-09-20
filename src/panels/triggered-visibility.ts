export type TriggeredPhase = 'in' | 'out';

const EDGE_EPSILON = 0.004;

export function triggeredVisibility(
  localProgress: number,
  previous: TriggeredPhase,
  start: number,
  end: number,
): TriggeredPhase {
  if (localProgress < start - EDGE_EPSILON) {
    return 'out';
  }
  if (localProgress > end + EDGE_EPSILON) {
    return 'out';
  }
  if (localProgress >= start - EDGE_EPSILON) {
    if (previous === 'in' && localProgress <= end + EDGE_EPSILON) {
      return 'in';
    }
    if (localProgress >= start) {
      return 'in';
    }
  }
  return previous;
}