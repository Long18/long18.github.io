import type { Motion } from '@long18/stages/covers/handover-motion';
import { smooth } from '@long18/stages/covers/handover-motion';
import type { CameraShot } from '@long18/engine-world/camera-shot';

const DOLLY = 0.3; // share of the camera-to-target distance pulled back at full depth
const CRANE = 5; // world units the next stage's camera starts above its rest and lowers from

/** Mutates `shot`: dolly back while the scene recedes, then crane down as the next one rises. Rest motion leaves it alone. */
export function handoverShot(shot: CameraShot, motion: Motion): void {
  const pull = DOLLY * smooth(Math.max(motion.recede, motion.rise));
  const lift = CRANE * smooth(motion.rise);
  if (pull === 0 && lift === 0) return;
  const [px, py, pz] = shot.position;
  const [tx, ty, tz] = shot.target;
  shot.position = [px + (px - tx) * pull, py + (py - ty) * pull + lift, pz + (pz - tz) * pull];
}
