import { useCallback, useMemo, useState } from 'react';

import { projectDirs } from '../media-library/data/library-upload';
import { AssetPickerButton } from '../media-library/picker/asset-picker-button';
import { supabaseClient } from '../supabase-client';

import type { ProjectMediaRow } from '../../content/schema';

import { I18nTextInput } from '../projects/project-form-i18n-input';
import { Field } from '../projects/project-form-field';

import { MediaFieldDropzone } from './media-field-dropzone';
import { mediaFieldValidation } from './media-field-validation';
import { kindFromMime } from './media-kind';
import { rowFromPastedUrl } from './media-pasted-row';
import { mediaSizeMessage, mediaText } from './media-text';
import { mediaSizeCheck as sizeCheck, posterSizeCheck as posterCheck } from './media-limits';
import { readImageDimensions, readVideoDimensions } from './media-read-dimensions';
import type { MediaFieldPending } from './media-pending-file';
import { MediaFieldCompact } from './media-field-compact';
import { MediaFieldVideoSection } from './media-field-video-section';
import { rowFromLibraryFile } from './media-library-row';

export type MediaFieldProps = {
  row: ProjectMediaRow;
  onRowChange: (row: ProjectMediaRow) => void;
  pending: MediaFieldPending;
  onPendingChange: (pending: MediaFieldPending) => void;
  disabled?: boolean;
  embedOnly?: boolean;
  layout?: 'default' | 'compact';
};

export function MediaField({
  row,
  onRowChange,
  pending,
  onPendingChange,
  disabled,
  embedOnly,
  layout = 'default',
}: MediaFieldProps) {
  const [fileBytes, setFileBytes] = useState<number | undefined>();
  const [posterBytes, setPosterBytes] = useState<number | undefined>();

  const validation = useMemo(
    () => mediaFieldValidation(row, { fileBytes, posterBytes }),
    [row, fileBytes, posterBytes],
  );

  const onFiles = useCallback(
    async (files: FileList | null) => {
      const file = files?.[0];
      if (!file || disabled || embedOnly) return;
      const kind = kindFromMime(file.type, { animated: file.type === 'image/gif' });
      if (!kind) return;
      setFileBytes(file.size);
      let width: number | null = null;
      let height: number | null = null;
      try {
        const dims =
          kind === 'video'
            ? await readVideoDimensions(file)
            : await readImageDimensions(file);
        width = dims.width;
        height = dims.height;
      } catch {
        width = null;
        height = null;
      }
      const posterFile = file.type === 'image/gif' ? file : undefined;
      onPendingChange({ file: { file, posterFile }, cleared: false });
      onRowChange({
        ...row,
        kind,
        path: row.path,
        url: null,
        width,
        height,
        playback: kind === 'video' ? row.playback ?? 'loop' : null,
        poster_path: kind === 'animation' ? row.poster_path : row.poster_path,
      });
    },
    [disabled, embedOnly, onPendingChange, onRowChange, row],
  );

  const onPasteUrl = async (url: string) => {
    onPendingChange({ cleared: false });
    onRowChange(await rowFromPastedUrl(row, url));
  };

  const client = supabaseClient;
  const library =
    client && !embedOnly ? (
      <AssetPickerButton
        accept="media"
        disabled={disabled}
        uploadDirs={() => projectDirs(client, row.project_id)}
        onPick={([file]) => {
          const next = file ? rowFromLibraryFile(row, file) : null;
          if (!next) return;
          setFileBytes(undefined);
          onPendingChange({ cleared: false });
          onRowChange(next);
        }}
      />
    ) : null;

  const sizeMsg = useMemo(() => {
    if (fileBytes == null || row.kind === 'embed') return null;
    return mediaSizeMessage(sizeCheck(row.kind, fileBytes));
  }, [fileBytes, row.kind]);

  const posterMsg =
    posterBytes != null && posterCheck(posterBytes).level === 'error'
      ? mediaText.posterTooLarge
      : null;

  if (layout === 'compact') {
    return (
      <MediaFieldCompact
        row={row}
        pending={pending}
        validation={validation}
        fileBytes={fileBytes}
        disabled={disabled}
        onRowChange={onRowChange}
        onPendingChange={onPendingChange}
        onFiles={onFiles}
        onPasteUrl={onPasteUrl}
        library={library}
      />
    );
  }

  return (
    <div className="card">
      <div className="card__body" style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <MediaFieldDropzone
        onFiles={onFiles}
        onPasteUrl={onPasteUrl}
        disabled={disabled}
        filesEnabled={!embedOnly}
        library={library}
      />
      {(row.path || row.url) && (
        <p className="field__hint">{row.kind === 'embed' ? row.url : row.path}</p>
      )}
      {validation.embedHost === 'error' ? (
        <p className="note note--bad">{mediaText.embedHostInvalid}</p>
      ) : null}
      {sizeMsg && row.kind !== 'embed' ? (
        <p className={`note${sizeCheck(row.kind, fileBytes ?? 0).level === 'error' ? ' note--bad' : ''}`}>
          {sizeMsg}
        </p>
      ) : null}
      <MediaFieldVideoSection
        row={row}
        pending={pending}
        validation={validation}
        posterMsg={posterMsg}
        onRowChange={onRowChange}
        onPendingChange={onPendingChange}
        setPosterBytes={setPosterBytes}
      />
      <Field label={mediaText.altCaption} required error={validation.altEn === 'error' ? mediaText.altRequired : undefined}>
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
      <button
        type="button"
        className="btn btn--sm btn--danger"
        style={{ justifySelf: 'start' }}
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
  );
}