/** Coins lit by a 0-100 load percentage: one per 20, at most five. */
export function coinsShown(progress: number): number {
  return Math.min(5, Math.floor(progress / 20));
}

/** Pill fill 0..1 from core's hold progress (core already drains it when released). */
export function gateFill(holdProgress: number, holding: boolean): number {
  void holding;
  return Math.min(1, Math.max(0, holdProgress));
}
