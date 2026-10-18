/** Dev probe (`?frameProbe=1`): the worst frame time over the 16 frames after a stage change, in `window.__frameProbe[stageId]`. */
export function createFrameProbe() {
  let left = 0;
  let max = 0;
  return {
    start() {
      left = 16;
      max = 0;
    },
    sample(stageId: string, dt: number) {
      if (left <= 0) return;
      max = Math.max(max, dt * 1000);
      left -= 1;
      if (left > 0) return;
      const w = window as Window & { __frameProbe?: Record<string, number> };
      w.__frameProbe = { ...w.__frameProbe, [stageId]: Math.round(max) };
    },
  };
}
