import { useCallback, useMemo, useState } from 'react';

import type { ProjectMediaRow } from '../../content/schema';

import { I18nTextInput } from '../kit/i18n-text-input';
import { Field } from '../kit/field';

import { MediaFieldDropzone } from './media-field-dropzone';
import { mediaFieldValidation } from './media-field-validation';
import { mediaKindForInput, kindFromMime } from './media-kind';
import { mediaSizeMessage, mediaText } from './media-text';
import { mediaSizeCheck as sizeCheck, posterSizeCheck as posterCheck } from './media-limits';
import { readImageDimensions, readVideoDimensions } from './media-read-dimensions';
import type { MediaFieldPending } from './media-pending-file';
import { isAllowedEmbedUrl } from './embed-hosts';
import { MediaFieldVideoSection } from './media-field-video-section';

export type MediaFieldProps = {
  row: ProjectMediaRow;
  onRowChange: (row: ProjectMediaRow) => void;
  pending: MediaFieldPending;
  onPendingChange: (pending: MediaFieldPending) => void;
  disabled?: boolean;
  embedOnly?: boolean;
};

export function MediaField({
  row,
  onRowChange,
  pending,
  onPendingChange,
  disabled,
  embedOnly,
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

  const onPasteUrl = (url: string) => {
    if (!isAllowedEmbedUrl(url)) {
      onRowChange({ ...row, kind: 'embed', path: null, url });
      return;
    }
    const kind = mediaKindForInput({ pastedUrl: url });
    if (kind !== 'embed') return;
    onPendingChange({ cleared: false });
    onRowChange({
      ...row,
      kind: 'embed',
      path: null,
      url,
      poster_path: null,
      playback: null,
      width: null,
      height: null,
    });
  };

  const sizeMsg = useMemo(() => {
    if (fileBytes == null || row.kind === 'embed') return null;
    return mediaSizeMessage(sizeCheck(row.kind, fileBytes));
  }, [fileBytes, row.kind]);

  const posterMsg =
    posterBytes != null && posterCheck(posterBytes).level === 'error'
      ? mediaText.posterTooLarge
      : null;

  return (
    <div className="space-y-4 rounded border border-zinc-800 p-4">
      <MediaFieldDropzone
        onFiles={onFiles}
        onPasteUrl={onPasteUrl}
        disabled={disabled}
        filesEnabled={!embedOnly}
      />
      {(row.path || row.url) && (
        <p className="text-xs text-zinc-500">
          {row.kind === 'embed' ? row.url : row.path}
        </p>
      )}
      {validation.embedHost === 'error' ? (
        <p className="text-sm text-red-400">{mediaText.embedHostInvalid}</p>
      ) : null}
      {sizeMsg && row.kind !== 'embed' ? (
        <p
          className={`text-sm ${sizeCheck(row.kind, fileBytes ?? 0).level === 'error' ? 'text-red-400' : 'text-amber-300'}`}
        >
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
        className="text-sm text-red-400 underline"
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
  );
}