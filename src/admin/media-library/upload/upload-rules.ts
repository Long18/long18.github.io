import { MEDIA_LIMIT_BYTES } from '../../media/media-limits';
import type { MediaErrorCode } from '../data/media-error';

/** Accepted types and their limits; mirrors private.media_upload_limit, which has the final say. */
export const UPLOAD_LIMIT_BYTES: Record<string, number> = {
  'image/png': MEDIA_LIMIT_BYTES.image,
  'image/jpeg': MEDIA_LIMIT_BYTES.image,
  'image/webp': MEDIA_LIMIT_BYTES.image,
  'image/gif': MEDIA_LIMIT_BYTES.animation,
  'video/mp4': MEDIA_LIMIT_BYTES.video,
  'video/webm': MEDIA_LIMIT_BYTES.video,
  'application/pdf': MEDIA_LIMIT_BYTES.resume,
  'model/gltf-binary': MEDIA_LIMIT_BYTES.video,
};

const BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  mp4: 'video/mp4',
  webm: 'video/webm',
  pdf: 'application/pdf',
  glb: 'model/gltf-binary',
};

/** The browser's type, or one read from the extension when the browser gives none (.glb, some .webm). */
export function uploadMime(file: { name: string; type: string }): string {
  if (file.type) return file.type.toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return BY_EXTENSION[ext] ?? '';
}

export function uploadProblem(mime: string, size: number): MediaErrorCode | null {
  const limit = UPLOAD_LIMIT_BYTES[mime];
  if (!limit) return 'type_not_allowed';
  if (size <= 0 || size > limit) return 'too_large';
  return null;
}

/** For the file input's accept attribute. */
export const UPLOAD_ACCEPT = [...Object.keys(UPLOAD_LIMIT_BYTES), '.glb'].join(',');
