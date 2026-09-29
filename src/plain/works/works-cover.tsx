import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';

export type WorksCoverProps = {
  cover: ResolvedProjectMedia | null;
  title: string;
  className?: string;
};

export function WorksCover({ cover, title, className = '' }: WorksCoverProps) {
  if (!cover?.poster_path && !cover?.path && !cover?.url) {
    return (
      <div
        className={`works-cover works-cover--empty ${className}`.trim()}
        role="img"
        aria-label={title}
      />
    );
  }
  const asset = cover.path ?? cover.url ?? '';
  const poster = cover.poster_path ?? asset;
  if (cover.kind === 'video') {
    return (
      <div className={`works-cover ${className}`.trim()}>
        <video
          className="works-cover__media"
          muted
          playsInline
          loop
          preload="none"
          poster={poster || undefined}
          aria-label={cover.alt || title}
        >
          {asset ? <source src={asset} type="video/mp4" /> : null}
        </video>
      </div>
    );
  }
  return (
    <WorksCoverImage
      className={`works-cover ${className}`.trim()}
      src={poster}
      alt={cover.alt || title}
    />
  );
}

function WorksCoverImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <div className={className}>
      <img
        className="works-cover__media"
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}