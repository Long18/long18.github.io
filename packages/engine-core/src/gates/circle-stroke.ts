import {
  DEFAULT_CIRCLE_STROKE_CONFIG,
  type CircleStrokeConfig,
} from '@long18/engine-core/gates/circle-stroke-config';

export type { CircleStrokeConfig } from '@long18/engine-core/gates/circle-stroke-config';
export { DEFAULT_CIRCLE_STROKE_CONFIG } from '@long18/engine-core/gates/circle-stroke-config';

export type StrokeSample = { x: number; y: number; t?: number };

const TAU = Math.PI * 2;

function wrapAngle(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= TAU;
  while (d <= -Math.PI) d += TAU;
  return d;
}

type StrokeMetrics = {
  sampleCount: number;
  meanRadius: number;
  radiusCv: number;
  absWinding: number;
  chord: number;
};

function strokeMetrics(samples: readonly StrokeSample[]): StrokeMetrics | null {
  const n = samples.length;
  if (n < 2) return null;
  let cx = 0;
  let cy = 0;
  for (const s of samples) {
    cx += s.x;
    cy += s.y;
  }
  cx /= n;
  cy /= n;

  let sumR = 0;
  let sumR2 = 0;
  for (const s of samples) {
    const r = Math.hypot(s.x - cx, s.y - cy);
    sumR += r;
    sumR2 += r * r;
  }
  const meanRadius = sumR / n;
  const variance = Math.max(0, sumR2 / n - meanRadius * meanRadius);
  const radiusCv = meanRadius > 0 ? Math.sqrt(variance) / meanRadius : Infinity;

  let winding = 0;
  for (let i = 1; i < n; i += 1) {
    const a0 = Math.atan2(samples[i - 1].y - cy, samples[i - 1].x - cx);
    const a1 = Math.atan2(samples[i].y - cy, samples[i].x - cx);
    winding += wrapAngle(a1 - a0);
  }

  const first = samples[0];
  const last = samples[n - 1];
  const chord = Math.hypot(last.x - first.x, last.y - first.y);

  return {
    sampleCount: n,
    meanRadius,
    radiusCv,
    absWinding: Math.abs(winding),
    chord,
  };
}

function passesAcceptance(m: StrokeMetrics, cfg: CircleStrokeConfig): boolean {
  if (m.sampleCount < cfg.minSamples) return false;
  if (m.meanRadius < cfg.minMeanRadius) return false;
  if (m.radiusCv > cfg.maxRadiusCv) return false;
  if (m.absWinding < cfg.minWindingRad) return false;
  if (m.chord > m.meanRadius * cfg.maxChordFactor) return false;
  return true;
}

export type CircleStroke = {
  sample: (x: number, y: number, t?: number) => void;
  matches: () => boolean;
  end: () => boolean;
  reset: () => void;
  progress: () => number;
  nearComplete: () => boolean;
  drawing: () => boolean;
  speed: () => number;
};

export type CircleStrokeOptions = {
  config?: CircleStrokeConfig;
  /** Called once when the stroke is accepted (end() returns true). */
  onAccept?: () => void;
};

export function createCircleStroke(
  options: CircleStrokeOptions = {},
): CircleStroke {
  const config = options.config ?? DEFAULT_CIRCLE_STROKE_CONFIG;
  const onAccept = options.onAccept;
  const samples: StrokeSample[] = [];
  let active = false;
  let lastSpeed = 0;
  let cachedMetrics: StrokeMetrics | null = null;
  let cachedSampleCount = -1;

  const reset = (): void => {
    samples.length = 0;
    active = false;
    lastSpeed = 0;
    cachedMetrics = null;
    cachedSampleCount = -1;
  };

  const metrics = (): StrokeMetrics | null => {
    const n = samples.length;
    if (n === cachedSampleCount) return cachedMetrics;
    cachedSampleCount = n;
    cachedMetrics = strokeMetrics(samples);
    return cachedMetrics;
  };

  return {
    sample(x, y, t) {
      if (samples.length >= config.maxSamples) return;
      const prev = samples[samples.length - 1];
      if (prev && t !== undefined && prev.t !== undefined) {
        const dt = t - prev.t;
        if (dt > 0) {
          lastSpeed = Math.hypot(x - prev.x, y - prev.y) / dt;
        }
      }
      samples.push({ x, y, t });
      active = true;
    },
    matches() {
      const m = metrics();
      return m !== null && passesAcceptance(m, config);
    },
    end() {
      const ok = this.matches();
      reset();
      if (ok && onAccept) onAccept();
      return ok;
    },
    reset,
    progress() {
      const m = metrics();
      if (!m) return 0;
      return Math.min(1, m.absWinding / config.minWindingRad);
    },
    nearComplete() {
      const m = metrics();
      if (!m) return false;
      return m.absWinding >= config.nearCompleteFraction * config.minWindingRad;
    },
    drawing() {
      return active && samples.length > 0;
    },
    speed() {
      return lastSpeed;
    },
  };
}