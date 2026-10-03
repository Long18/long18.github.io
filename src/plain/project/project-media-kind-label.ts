import type { Locale } from '../../i18n';
import type { I18nKey } from '../../i18n';
import { t } from '../../i18n';
import type { ProjectViewerKind } from './project-media-view';

const KIND_KEYS: Record<ProjectViewerKind, I18nKey> = {
  image: 'plain.project.media.kind.image',
  gif: 'plain.project.media.kind.gif',
  video: 'plain.project.media.kind.video',
  'video-controls': 'plain.project.media.kind.videoControls',
};

export function mediaKindLabel(locale: Locale, kind: ProjectViewerKind): string {
  return t(locale, KIND_KEYS[kind]);
}