/** World layout for the press-start gate set (pedestal at origin). */
export const PRESS_PEDESTAL = { radius: 1.65, height: 0.32 } as const;

/** Shallow triangle so the three bodies (about 1.4 wide at trio scale) never cut into each other. */
const TRIO_SLOTS = [
  { x: -1.15, z: 0.4 },
  { x: 0, z: -0.5 },
  { x: 1.15, z: 0.4 },
] as const;

/** Trio slots on the pedestal top (the cylinder is centred on the floor): yellow left, blue centre (back), red right. */
export function pressTrioWorld(index: 0 | 1 | 2): { x: number; z: number; y: number } {
  return { ...TRIO_SLOTS[index], y: PRESS_PEDESTAL.height / 2 };
}

/** Ground radius of an actor's body per unit of scale (the bodies are round and wide); no two actors' circles may cross. */
export const ACTOR_RADIUS = 0.62;

export type PressActor = {
  id: string;
  color: 'yellow' | 'blue' | 'red';
  scale: number;
  x: number;
  y: number;
  z: number;
  /** Background crowd flag: tier `low` hides every second flagged actor, so a flagged pair is listed A, B, A, B and only the B pair goes. */
  crowd: boolean;
};

const CROWD_SCALE = { sm: 0.55, md: 0.58 } as const;
const TRIO_SCALE = 0.92;
const crowd = (id: number, color: PressActor['color'], size: keyof typeof CROWD_SCALE, x: number, z: number, flag = true): PressActor => ({
  id: `crowd-${id}`,
  color,
  scale: CROWD_SCALE[size],
  x,
  y: 0,
  z,
  crowd: flag,
});
const trio = (i: 0 | 1 | 2): PressActor => ({
  id: `trio-${['yellow', 'blue', 'red'][i]}`,
  color: (['yellow', 'blue', 'red'] as const)[i],
  scale: TRIO_SCALE,
  ...pressTrioWorld(i),
  crowd: false,
});

/**
 * Cast order is the ActorPose order: six crowd members (pairs left, right and back, listed A0 B0 A1 B1 C0 C1),
 * then the trio. Pairs A and B stand beside the pedestal (never behind the trio on screen), pair C far back flanking the fountain, so no body hides another.
 */
export const PRESS_ACTORS: readonly PressActor[] = [
  crowd(0, 'red', 'md', -3.4, -0.3),
  crowd(1, 'blue', 'md', 3.4, -0.3),
  crowd(2, 'yellow', 'sm', -2.55, -0.4),
  crowd(3, 'yellow', 'sm', 2.55, -0.4),
  crowd(4, 'blue', 'sm', -1.9, -6.2, false),
  crowd(5, 'red', 'md', 1.9, -6.2, false),
  trio(0),
  trio(1),
  trio(2),
];

/** Conversation pairs by cast index (A left, B right, C back, D yellow and blue on the pedestal); the red one points. */
export const PRESS_GROUPS = [
  [0, 2],
  [1, 3],
  [4, 5],
  [6, 7],
] as const;

/** Resting yaw (radians, 0 = facing the camera, + = toward +x): crowd faces its partner, the trio turns in a little. */
export const PRESS_YAW: readonly number[] = PRESS_ACTORS.map((a, i) => {
  if (i >= 6) return [0.5, -0.35, 0.42][i - 6]!;
  const g = PRESS_GROUPS.find((pair) => (pair as readonly number[]).includes(i))!;
  const other = PRESS_ACTORS[g[0] === i ? g[1] : g[0]]!;
  return Math.atan2(other.x - a.x, other.z - a.z);
});

/** Yaw that faces the wide camera from a ground spot. */
export const pressYawToCamera = (x: number, z: number): number => Math.atan2(-1.1 - x, 13.7 - z);
