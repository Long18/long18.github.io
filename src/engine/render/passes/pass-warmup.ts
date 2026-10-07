export type PassWarmup = {
  /** Call when a pass becomes enabled after being off; runs one hidden render once. */
  request: (passId: string) => void;
  /** Returns true only the first time a pass needs its hidden warm-up render. */
  consumeWarmup: (passId: string) => boolean;
  reset: () => void;
};

export function createPassWarmup(): PassWarmup {
  const pending = new Set<string>();
  const done = new Set<string>();

  return {
    request(passId) {
      if (!done.has(passId)) pending.add(passId);
    },
    consumeWarmup(passId) {
      if (!pending.has(passId) || done.has(passId)) return false;
      pending.delete(passId);
      done.add(passId);
      return true;
    },
    reset() {
      pending.clear();
      done.clear();
    },
  };
}