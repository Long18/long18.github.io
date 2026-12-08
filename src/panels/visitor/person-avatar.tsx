import { useState } from 'react';

type PersonAvatarProps = { name: string; url: string | null; className: string };

/**
 * A person's picture, or the first letter of their name when there is none or it fails to load (provider links
 * expire). Decorative: the name is always written beside it. Used by the visitor panels and the admin.
 */
export function PersonAvatar({ name, url, className }: PersonAvatarProps) {
  // The URL that failed, not a flag: a new URL gets its own try.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  return (
    <span className={className} aria-hidden="true">
      {url && url !== failedUrl ? (
        <img src={url} alt="" referrerPolicy="no-referrer" loading="lazy" onError={() => setFailedUrl(url)} />
      ) : (
        name.trim().charAt(0).toUpperCase()
      )}
    </span>
  );
}
