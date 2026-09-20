import { useState } from 'react';

import {
  triggeredVisibility,
  type TriggeredPhase,
} from './triggered-visibility';

export function useTriggered(
  localProgress: number,
  start: number,
  end: number,
): TriggeredPhase {
  const [phase, setPhase] = useState<TriggeredPhase>(() =>
    triggeredVisibility(localProgress, 'out', start, end),
  );
  const [tracked, setTracked] = useState(() => ({
    localProgress,
    start,
    end,
  }));

  if (
    tracked.localProgress !== localProgress ||
    tracked.start !== start ||
    tracked.end !== end
  ) {
    setTracked({ localProgress, start, end });
    setPhase(
      triggeredVisibility(localProgress, phase, start, end),
    );
  }

  return phase;
}