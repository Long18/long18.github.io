export type CircleStrokeConfig = {
  minSamples: number;
  maxSamples: number;
  maxRadiusCv: number;
  minWindingRad: number;
  nearCompleteFraction: number;
  maxChordFactor: number;
  minMeanRadius: number;
};

/** Port `loader.md` §3.2 (`jg`, `kg`, `Dg`, `Og`, `Ag`). */
export const DEFAULT_CIRCLE_STROKE_CONFIG: CircleStrokeConfig = {
  minSamples: 20,
  maxSamples: 1000,
  maxRadiusCv: 0.35,
  minWindingRad: 5.76,
  nearCompleteFraction: 0.9,
  maxChordFactor: 1,
  minMeanRadius: 0.02,
};