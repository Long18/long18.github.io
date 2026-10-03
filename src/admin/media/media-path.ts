import type { ProjectMediaSlot } from '../../content/schema';

export function buildMediaObjectPath(input: {
  projectId: string;
  slot: ProjectMediaSlot | 'profile';
  randomId: string;
  ext: string;
}): string {
  const ext = input.ext.replace(/^\./, '');
  if (input.slot === 'profile') {
    return `profile/${input.randomId}.${ext}`;
  }
  return `${input.projectId}/${input.slot}/${input.randomId}.${ext}`;
}

export function buildPosterObjectPath(mediaPath: string): string {
  const dot = mediaPath.lastIndexOf('.');
  if (dot === -1) return `${mediaPath}-poster`;
  return `${mediaPath.slice(0, dot)}-poster${mediaPath.slice(dot)}`;
}

export function buildProfileObjectPath(input: { randomId: string; ext: string }): string {
  return buildMediaObjectPath({ ...input, projectId: '', slot: 'profile' });
}

export function newMediaRandomId(): string {
  return crypto.randomUUID();
}