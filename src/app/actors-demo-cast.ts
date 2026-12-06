import type { ActorAction, ActorPose } from '@long18/engine-world/actors/actor-types';

const ACTIONS: ActorAction[] = ['idle', 'walk', 'run', 'jump', 'carry', 'drop', 'cheer', 'wave', 'lean', 'point'];
const STEP_S = 1.6;

/** Dev only (`?actors=demo`): three actors cycling through every action in the middle of the viewport. */
export function createActorsDemoCast(): (nowMs: number) => readonly ActorPose[] {
  const card = { kind: 'card' as const, ref: `${import.meta.env.BASE_URL}art/dontlookup/pay.jpg` };
  const coin = { kind: 'coin' as const, ref: 'React' };
  const poses: ActorPose[] = (['yellow', 'blue', 'red'] as const).map((color, i) => ({
    id: `demo-${color}`, color, x: 0, y: 0, scale: 2, facing: i === 2 ? -1 : 1, action: 'idle', phase: 0, opacity: 1,
  }));
  return (nowMs) => {
    const s = nowMs / 1000;
    poses.forEach((pose, i) => {
      const k = Math.floor(s / STEP_S) + i * 3;
      pose.action = ACTIONS[k % ACTIONS.length];
      pose.phase = (s % STEP_S) / STEP_S;
      pose.x = window.innerWidth * (0.3 + 0.2 * i);
      pose.y = window.innerHeight * 0.72;
      pose.scale = window.innerWidth < 768 ? 1.4 : 2;
      pose.prop = i === 0 ? card : i === 1 ? coin : undefined;
    });
    return poses;
  };
}
