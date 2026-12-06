// Engine Core - Pure TypeScript core (no three, React, Howler, DOM)
// Re-exports all public APIs

export * from './experience';
// snapshot: avoid duplicate QualityTier, SceneTone (from quality, engine)
export type {
  Phase,
  GateSnapshot,
  HandoverSnapshot,
  ExperienceSnapshot,
  LoadGroup,
  Intent,
  HintKind,
} from './snapshot';
export * from './segments';
export * from './scroll';
// scroll-bounds: avoid duplicate SEGMENT_EPS (from scroll subpath)
export { scrollBounds } from './scroll-bounds';
// scroll-velocity: avoid duplicate (from scroll subpath)
export { stepVelocity, velocityVar, VELOCITY_REF_VH_S } from './scroll-velocity';
export * from './experience-step';
export * from './experience-running-step';
export * from './experience-resize';
export * from './experience-apply';
export * from './experience-hint';
export * from './experience-internals';
export * from './build-experience-snapshot';
export * from './snapshot-hold';
export * from './stage-enter-hold';

export * from './gates';
export * from './loading';
export * from './quality';
// timeline: explicit exports to avoid conflicts with segments.ts (Segment) and covers (CoverKind)
export {
  createTimeline,
  type Timeline,
  type TimelineLocation,
  type SegmentBounds,
  type SegmentGate,
  type Segment as TimelineSegment,
  type CoverKind as TimelineCoverKind,
} from './timeline';
export * from './engine';
export * from './covers';
export * from './motion';