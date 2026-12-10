import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import { shareText } from '../../i18n/share-messages';
import type { Locale } from '../../i18n/messages';
import { sharedFileUrl, type SharedFile } from './share-api';

const KB = 1024;
const size = (bytes: number | null) =>
  bytes === null ? '' : bytes < KB * KB ? `${Math.max(1, Math.round(bytes / KB))} KB` : `${(bytes / KB / KB).toFixed(1)} MB`;

/** One shared file: the picture or the video, its name and size, and Download when the link allows it. */
export function ShareFile({ file, locale, allowDownload }: { file: SharedFile; locale: Locale; allowDownload: boolean }) {
  const url = sharedFileUrl(file.key);
  const image = file.mime?.startsWith('image/');
  const video = file.mime?.startsWith('video/');
  return (
    <figure className="share-file">
      <div className="share-file__media">
        {image ? (
          <MediaLoadReveal seed={file.key}>
            <img src={url} alt={file.name} width={file.width ?? undefined} height={file.height ?? undefined} loading="lazy" />
          </MediaLoadReveal>
        ) : video ? (
          <MediaLoadReveal seed={file.key}>
            <video src={url} controls preload="metadata" aria-label={file.name} />
          </MediaLoadReveal>
        ) : (
          <p>{shareText(locale, 'share.noPreview')}</p>
        )}
      </div>
      <figcaption className="share-file__caption">
        <span className="share-file__name">
          {file.path}
          {file.name}
        </span>
        <span className="share-file__size">{size(file.size)}</span>
        {allowDownload ? (
          <a
            className="share-file__download"
            href={sharedFileUrl(file.key, file.name)}
            aria-label={shareText(locale, 'share.downloadName', { name: file.name })}
          >
            {shareText(locale, 'share.download')}
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}
