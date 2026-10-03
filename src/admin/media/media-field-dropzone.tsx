import { useId, useRef } from 'react';

import { mediaText } from './media-text';

type MediaFieldDropzoneProps = {
  onFiles: (files: FileList | null) => void;
  onPasteUrl: (url: string) => void;
  disabled?: boolean;
  filesEnabled?: boolean;
};

export function MediaFieldDropzone({
  onFiles,
  onPasteUrl,
  disabled,
  filesEnabled = true,
}: MediaFieldDropzoneProps) {
  const inputId = useId();
  const urlId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-3">
      {filesEnabled ? (
        <div
          role="button"
          tabIndex={0}
          className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded border border-dashed border-zinc-600 bg-zinc-900/50 px-4 py-6 text-center text-sm text-zinc-400 focus:border-amber-500 focus:outline-none"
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
          <span>{mediaText.dropLabel}</span>
          <span className="text-amber-400">{mediaText.chooseFile}</span>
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
      <div>
        <label htmlFor={urlId} className="mb-1 block text-xs text-zinc-400">
          {mediaText.pasteUrl}
        </label>
        <input
          id={urlId}
          type="url"
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
          placeholder={mediaText.pastePlaceholder}
          disabled={disabled}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v) onPasteUrl(v);
          }}
        />
        <p className="mt-1 text-xs text-zinc-500">{mediaText.pasteHint}</p>
      </div>
    </div>
  );
}