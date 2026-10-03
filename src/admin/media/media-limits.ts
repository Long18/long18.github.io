import type { ProjectMediaRow } from '../../content/schema';

type ProjectMediaKind = ProjectMediaRow['kind'];

export const MEDIA_LIMIT_BYTES = {
  image: 8 * 1024 * 1024,
  animation: 10 * 1024 * 1024,
  video: 50 * 1024 * 1024,
  poster: 1 * 1024 * 1024,
  resume: 5 * 1024 * 1024,
} as const;

export const MEDIA_WARN_BYTES = {
  animation: 3 * 1024 * 1024,
  video: 20 * 1024 * 1024,
} as const;

export type MediaSizeLevel = 'ok' | 'warning' | 'error';

export type MediaSizeCheck = { level: MediaSizeLevel; code?: 'over_limit' | 'large_animation' | 'large_video' };

export function mediaSizeCheck(kind: Exclude<ProjectMediaKind, 'embed'>, bytes: number): MediaSizeCheck {
  const limit =
    kind === 'image'
      ? MEDIA_LIMIT_BYTES.image
      : kind === 'animation'
        ? MEDIA_LIMIT_BYTES.animation
        : MEDIA_LIMIT_BYTES.video;
  if (bytes > limit) return { level: 'error', code: 'over_limit' };
  if (kind === 'animation' && bytes > MEDIA_WARN_BYTES.animation) {
    return { level: 'warning', code: 'large_animation' };
  }
  if (kind === 'video' && bytes > MEDIA_WARN_BYTES.video) {
    return { level: 'warning', code: 'large_video' };
  }
  return { level: 'ok' };
}

export function posterSizeCheck(bytes: number): MediaSizeCheck {
  if (bytes > MEDIA_LIMIT_BYTES.poster) return { level: 'error', code: 'over_limit' };
  return { level: 'ok' };
}