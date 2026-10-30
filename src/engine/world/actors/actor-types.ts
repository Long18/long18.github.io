export type ActorAction =
  | 'idle' | 'walk' | 'run' | 'jump' | 'carry' | 'drop' | 'cheer' | 'wave' | 'lean' | 'point' | 'talk';

export type ActorColor = 'yellow' | 'blue' | 'red';

/** One actor for one frame. `x`/`y` are CSS px in the stage section (origin top-left); `y` is the feet. `scale` 1 = 64 CSS px tall. */
export type ActorPose = {
  id: string;
  color: ActorColor;
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  action: ActorAction;
  /** 0..1; cyclic for idle/walk/run/cheer/wave/carry/talk, one-shot for jump/drop/lean/point. */
  phase: number;
  prop?: { kind: 'card' | 'coin'; ref: string };
  opacity: number;
  /** Background crowd: tier `low` draws every other one. Never set on named actors. */
  crowd?: boolean;
  /** Yaw in radians toward the camera; default `TURN` (3/4 view). Near 1.2 reads as profile. */
  turn?: number;
  /** World ground position; when omitted the layer maps CSS px through the camera. `y` is the floor under the feet (default 0). */
  world?: { x: number; z: number; y?: number };
};

/** Rects of `data-actor-anchor` elements, in the stage section's CSS px. */
export type ActorLayout = Record<string, { x: number; y: number; w: number; h: number }>;

/** Default actor height in CSS px at `scale` 1. */
export const ACTOR_HEIGHT_PX = 64;
