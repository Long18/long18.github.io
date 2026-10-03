import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';

export type ProjectViewerKind = 'image' | 'gif' | 'video' | 'video-controls';

export function mediaAssetSrc(media: ResolvedProjectMedia): string {
  return media.asset_path ?? '';
}

export function mediaPosterSrc(media: ResolvedProjectMedia): string {
  return media.poster_path ?? media.path ?? mediaPosterFallback(media);
}

function mediaPosterFallback(media: ResolvedProjectMedia): string {
  if (media.kind === 'image' || media.kind === 'animation') {
    return media.path ?? '';
  }
  return '';
}

export function viewerKindForMedia(media: ResolvedProjectMedia): ProjectViewerKind {
  if (media.kind === 'image') return 'image';
  if (media.kind === 'animation') return 'gif';
  if (media.kind === 'video' && media.playback === 'controls') return 'video-controls';
  if (media.kind === 'video') return 'video';
  return 'video-controls';
}

export function mediaDimensions(media: ResolvedProjectMedia): { width: number; height: number } {
  return {
    width: media.width ?? 1600,
    height: media.height ?? 1000,
  };
}