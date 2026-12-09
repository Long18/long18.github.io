import type { ProjectMediaRow } from '../../content/schema';

type ProjectMediaKind = ProjectMediaRow['kind'];

import { isAllowedEmbedUrl } from './embed-hosts';

export function kindFromMime(
  mime: string,
  opts?: { animated?: boolean },
): ProjectMediaKind | null {
  const type = mime.toLowerCase();
  if (type === 'image/gif') return 'animation';
  if (type === 'image/webp') return opts?.animated ? 'animation' : 'image';
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  return null;
}

export function isPastedImageUrl(url: string): boolean {
  return /^https?:\/\/\S+\.(png|jpe?g|webp|avif)(\?\S*)?$/i.test(url.trim());
}

export function isHostedVideoUrl(url: string): boolean {
  return isAllowedEmbedUrl(url);
}

export function mediaKindForInput(input: {
  mime?: string;
  animated?: boolean;
  pastedUrl?: string;
}): ProjectMediaKind | null {
  if (input.pastedUrl?.trim()) {
    return isHostedVideoUrl(input.pastedUrl) ? 'embed' : null;
  }
  if (input.mime) return kindFromMime(input.mime, { animated: input.animated });
  return null;
}

export function fileExtensionForMime(mime: string): string {
  const map: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
  };
  return map[mime.toLowerCase()] ?? 'bin';
}