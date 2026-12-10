import type { MediaSizeCheck } from './media-limits';

export function mediaSizeMessage(check: MediaSizeCheck): string | null {
  if (check.level === 'error') return mediaText.fileTooLarge;
  if (check.code === 'large_animation') return mediaText.warnLargeGif;
  if (check.code === 'large_video') return mediaText.warnLargeVideo;
  return null;
}

export const mediaText = {
  dropLabel: 'Drop an image, GIF, video, or paste a hosted video link',
  chooseFile: 'Choose file',
  pasteUrl: 'Hosted video link',
  pastePlaceholder: 'https://www.youtube.com/watch?v=…',
  pasteHint: 'YouTube or Vimeo watch URLs only until the shared host allowlist ships.',
  remove: 'Remove media',
  altCaption: 'Alt text (a11y, not under image)',
  caption: 'Caption (under image on page)',
  playback: 'Playback',
  loop: 'Muted loop (play / pause only)',
  controls: 'Full controls',
  loopCompact: 'Loop, muted',
  controlsCompact: 'Controls',
  poster: 'Poster image',
  choosePoster: 'Upload poster',
  posterRequired: 'A poster is required for video and GIF.',
  altRequired: 'English text alternative is required.',
  embedHostInvalid: 'This host is not allowed for embedded video.',
  fileTooLarge: 'This file exceeds the upload limit for its kind.',
  warnLargeGif: 'Large GIF — consider a muted video loop instead.',
  warnLargeVideo: 'Large video — consider a shorter clip.',
  posterTooLarge: 'Poster exceeds the 1 MB limit.',
  saving: 'Uploading…',
  uploadFailed: 'Upload failed.',
} as const;