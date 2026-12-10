import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ChevronLeft, ChevronRight, Link2, SquareArrowOutUpRight } from 'runeicons-react';

import { MediaLoadReveal } from '../../../components/media-load-reveal/media-load-reveal';
import { useAssetUsage } from '../data/use-asset-usage';
import type { MediaAsset } from '../data/media-types';
import { mediaPublicUrl } from '../data/media-url';
import { mediaLibraryText as t } from '../media-library-text';
import { shareText } from '../share/share-text';
import { MediaVersions } from '../versions/media-versions';
import { fileTypeLabel, formatBytes, formatDate, isImage } from './media-format';

type MediaPreviewProps = {
  client: SupabaseClient;
  asset: MediaAsset;
  onStep: (delta: -1 | 1) => void;
  onShare: () => void;
  refresh: () => void;
};

/** Detail pane of one file: the picture (click to zoom), arrows to step, Share, details, versions and every place that uses it. */
export function MediaPreview({ client, asset, onStep, onShare, refresh }: MediaPreviewProps) {
  const [zoomedId, setZoomedId] = useState<string | null>(null);
  const zoom = zoomedId === asset.id;
  const usage = useAssetUsage(asset.id);
  const url = mediaPublicUrl(client, asset.storage_path);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') onStep(-1);
      if (e.key === 'ArrowRight') onStep(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStep]);

  return (
    <div className="mlib-preview">
      <div className="mlib-preview__stage" data-zoom={zoom ? '' : undefined}>
        {isImage(asset.mime_type) ? (
          <button type="button" className="mlib-preview__zoom" aria-label={zoom ? t.preview.zoomOut : t.preview.zoomIn} onClick={() => setZoomedId(zoom ? null : asset.id)}>
            <MediaLoadReveal seed={asset.id}>
              <img src={url} alt={asset.name} />
            </MediaLoadReveal>
          </button>
        ) : asset.mime_type?.startsWith('video/') ? (
          <MediaLoadReveal seed={asset.id}>
            <video src={url} controls preload="metadata" />
          </MediaLoadReveal>
        ) : (
          <p className="muted">{t.preview.noPreview}</p>
        )}
      </div>
      <div className="toolbar">
        <button type="button" className="icon-btn" aria-label={t.preview.previous} onClick={() => onStep(-1)}>
          <ChevronLeft size={16} />
        </button>
        <button type="button" className="icon-btn" aria-label={t.preview.next} onClick={() => onStep(1)}>
          <ChevronRight size={16} />
        </button>
        <a className="btn btn--sm" href={url} target="_blank" rel="noreferrer">
          <SquareArrowOutUpRight size={14} aria-hidden /> {t.preview.openOriginal}
        </a>
        <button type="button" className="btn btn--sm" aria-label={shareText.shareLabel(asset.name)} onClick={onShare}>
          <Link2 size={14} aria-hidden /> {shareText.share}
        </button>
      </div>
      <h3 className="mlib-preview__h">{t.preview.details}</h3>
      <dl className="mlib-facts">
        <dt>{t.columns.type}</dt>
        <dd>{fileTypeLabel(asset.mime_type, asset.name)}</dd>
        <dt>{t.columns.size}</dt>
        <dd>{formatBytes(asset.size_bytes ?? 0)}</dd>
        {asset.width && asset.height ? (
          <>
            <dt>{t.preview.dimensions}</dt>
            <dd>{`${asset.width} × ${asset.height}`}</dd>
          </>
        ) : null}
        <dt>{t.columns.modified}</dt>
        <dd>{formatDate(asset.updated_at)}</dd>
        <dt>{t.preview.version}</dt>
        <dd>{asset.current_version}</dd>
        <dt>{t.preview.key}</dt>
        <dd>
          <code>{asset.storage_path}</code>
        </dd>
      </dl>
      <MediaVersions client={client} asset={asset} refresh={refresh} />
      <h3 className="mlib-preview__h">{t.preview.usedIn}</h3>
      {usage === null ? null : usage.length === 0 ? (
        <p className="muted">{t.preview.notUsed}</p>
      ) : (
        <ul className="mlib-usage">
          {usage.map((line) => (
            <li key={line.key}>
              {line.href ? <Link to={line.href}>{line.label}</Link> : <code>{line.label}</code>}
              <span className="muted"> · {line.field}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
