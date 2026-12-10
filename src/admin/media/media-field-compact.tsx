import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ProjectMediaRow } from '../../content/schema';
import { I18nTextInput } from '../projects/project-form-i18n-input';
import { Field } from '../projects/project-form-field';

import type { MediaFieldPending } from './media-pending-file';
import { MediaFieldDropzone } from './media-field-dropzone';
import type { MediaFieldValidation } from './media-field-validation';
import { mediaSizeMessage, mediaText } from './media-text';
import { mediaSizeCheck as sizeCheck } from './media-limits';
import { MediaFieldPlaybackSeg } from './media-field-playback-seg';

function formatMb(bytes: number): string {
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} kB`;
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function mediaFacts(row: ProjectMediaRow, fileBytes?: number): string {
  const parts: string[] = [row.kind ?? 'file'];
  if (row.width && row.height) parts.push(`${row.width} × ${row.height}`);
  if (fileBytes != null) parts.push(formatMb(fileBytes));
  if (row.kind === 'video' && row.poster_path) parts.push('poster from frame 1');
  return parts.join(' · ');
}

function savedThumbSrc(row: ProjectMediaRow): string | null {
  if (row.kind === 'embed') return null;
  return row.poster_path ?? row.path ?? row.url;
}

type MediaFieldCompactProps = {
  row: ProjectMediaRow;
  pending: MediaFieldPending;
  validation: MediaFieldValidation;
  fileBytes?: number;
  disabled?: boolean;
  onRowChange: (row: ProjectMediaRow) => void;
  onPendingChange: (pending: MediaFieldPending) => void;
  onFiles: (files: FileList | null) => void;
  onPasteUrl: (url: string) => void;
  library?: ReactNode;
};

export function MediaFieldCompact({
  row,
  pending,
  validation,
  fileBytes,
  disabled,
  onRowChange,
  onPendingChange,
  onFiles,
  onPasteUrl,
  library,
}: MediaFieldCompactProps) {
  const hasMedia = Boolean(row.path || row.url || pending.file?.file);
  const pendingFile = pending.file?.file ?? null;
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingFile) {
      // Blob URL lifecycle: clear when the pending file is gone.
      queueMicrotask(() => setPendingUrl(null));
      return;
    }
    let url: string | null = null;
    try {
      url = URL.createObjectURL(pendingFile);
    } catch {
      return;
    }
    queueMicrotask(() => setPendingUrl(url));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [pendingFile]);

  const imgSrc = pendingUrl ?? savedThumbSrc(row);
  const isVideoPreview =
    !pendingUrl && row.kind === 'video' && !row.poster_path && Boolean(row.path || row.url);
  const sizeMsg = useMemo(() => {
    if (fileBytes == null || row.kind === 'embed') return null;
    return mediaSizeMessage(sizeCheck(row.kind, fileBytes));
  }, [fileBytes, row.kind]);

  if (!hasMedia) {
    return (
      <MediaFieldDropzone onFiles={onFiles} onPasteUrl={onPasteUrl} disabled={disabled} filesEnabled library={library} />
    );
  }

  return (
    <div
      className="media-form"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!disabled) onFiles(e.dataTransfer.files);
      }}
    >
      {isVideoPreview ? (
        <MediaLoadReveal seed={row.id}>
          <video src={row.path ?? row.url ?? undefined} muted playsInline preload="metadata" />
        </MediaLoadReveal>
      ) : imgSrc ? (
        <MediaLoadReveal seed={row.id}>
          <img src={imgSrc} alt="" />
        </MediaLoadReveal>
      ) : (
        <div className="media-form__stub" aria-hidden />
      )}
      <div>
        <p className="facts">{mediaFacts(row, fileBytes)}</p>
        <MediaFieldPlaybackSeg row={row} disabled={disabled} onRowChange={onRowChange} />
        <Field
          label={mediaText.altCaption}
          required
          error={validation.altEn === 'error' ? mediaText.altRequired : undefined}
        >
          <I18nTextInput
            value={row.alt ?? { en: '' }}
            required
            onChange={(alt) => onRowChange({ ...row, alt })}
          />
        </Field>
        <Field label={mediaText.caption}>
          <I18nTextInput
            value={row.caption ?? { en: '' }}
            onChange={(caption) => onRowChange({ ...row, caption })}
          />
        </Field>
        {sizeMsg && row.kind !== 'embed' ? (
          <p className={`note${sizeCheck(row.kind, fileBytes ?? 0).level === 'error' ? ' note--bad' : ''}`}>
            {sizeMsg}
          </p>
        ) : null}
        <div className="toolbar">
        {library}
        <button
          type="button"
          className="btn btn--sm btn--danger"
          disabled={disabled}
          onClick={() => {
            onPendingChange({ cleared: true });
            onRowChange({
              ...row,
              path: null,
              url: null,
              poster_path: null,
            });
          }}
        >
          {mediaText.remove}
        </button>
        </div>
      </div>
    </div>
  );
}