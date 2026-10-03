import type { z } from 'zod';

import {
  projectBlockArrangementSchema,
  projectBlockMotionSchema,
} from '../../content/schema/project-block';
import { projectMediaSpeedSchema } from '../../content/schema/project-media';

type ProjectBlockArrangement = z.infer<typeof projectBlockArrangementSchema>;
type ProjectMediaSpeed = z.infer<typeof projectMediaSpeedSchema>;
type ProjectBlockMotion = z.infer<typeof projectBlockMotionSchema>;

const COLLAGE_SPEEDS: ProjectMediaSpeed[] = ['counter', 'fast', 'slow'];
const ROW_SPEEDS: ProjectMediaSpeed[] = ['slow', 'fast', 'slow', 'fast', 'slow', 'fast'];
const COLUMN_SPEEDS: ProjectMediaSpeed[] = ['slow', 'medium', 'slow', 'medium', 'slow', 'medium'];

export function galleryItemSpeed(
  arrangement: ProjectBlockArrangement,
  index: number,
  itemSpeed: ProjectMediaSpeed,
  blockMotion: ProjectBlockMotion | null,
): ProjectMediaSpeed | null {
  if (blockMotion === 'none' || arrangement === 'carousel') {
    return null;
  }
  if (itemSpeed !== 'auto') {
    return itemSpeed;
  }
  if (arrangement === 'collage') {
    return COLLAGE_SPEEDS[index % COLLAGE_SPEEDS.length] ?? 'slow';
  }
  if (arrangement === 'row') {
    return ROW_SPEEDS[index % ROW_SPEEDS.length] ?? 'slow';
  }
  return COLUMN_SPEEDS[index % COLUMN_SPEEDS.length] ?? 'slow';
}

export function mediaBlockDriftSpeed(
  itemSpeed: ProjectMediaSpeed,
  blockMotion: ProjectBlockMotion | null,
): ProjectMediaSpeed | null {
  if (blockMotion !== 'drift') return null;
  return itemSpeed === 'auto' ? 'slow' : itemSpeed;
}