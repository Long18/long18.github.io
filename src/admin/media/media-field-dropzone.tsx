import { useId, useRef, type ReactNode } from 'react';

import { mediaText } from './media-text';

type MediaFieldDropzoneProps = {
  onFiles: (files: FileList | null) => void;
  onPasteUrl: (url: string) => void;
  disabled?: boolean;
  filesEnabled?: boolean;
  /** "Choose from library", under the drop area. */
  library?: ReactNode;
};

export function MediaFieldDropzone({
  onFiles,
  onPasteUrl,
  disabled,
  filesEnabled = true,
  library,
}: MediaFieldDropzoneProps) {
  const inputId = useId();
  const urlId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      {filesEnabled ? (
        <div
          role="button"
          tabIndex={0}
          className="drop"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (disabled) return;
            onFiles(e.dataTransfer.files);
          }}
        >
          <b>{mediaText.dropLabel}</b>
          <span>{mediaText.chooseFile}</span>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/*,video/*"
            className="sr-only"
            disabled={disabled}
            onChange={(e) => onFiles(e.target.files)}
          />
        </div>
      ) : null}
      {library}
      <div className="field" style={{ margin: 0 }}>
        <label htmlFor={urlId}>{mediaText.pasteUrl}</label>
        <input
          id={urlId}
          type="url"
          className="input"
          placeholder={mediaText.pastePlaceholder}
          disabled={disabled}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v) onPasteUrl(v);
          }}
        />
        <span className="field__hint">{mediaText.pasteHint}</span>
      </div>
    </div>
  );
}