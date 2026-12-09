import { useEffect, useRef, useState } from 'react';

import { mediaLibraryText as t } from '../media-library-text';

type MediaNameInputProps = {
  name: string;
  isFolder: boolean;
  error: string | null;
  onCommit: (name: string) => void;
  onCancel: () => void;
};

/** Rename in place: the base name is selected (not the extension); Enter or leaving saves, Esc cancels. */
export function MediaNameInput({ name, isFolder, error, onCommit, onCancel }: MediaNameInputProps) {
  const [value, setValue] = useState(name);
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus();
    const dot = isFolder ? -1 : name.lastIndexOf('.');
    input.setSelectionRange(0, dot > 0 ? dot : name.length);
  }, [isFolder, name]);

  const commit = () => {
    if (done.current) return;
    done.current = true;
    const next = value.trim();
    if (!next || next === name) onCancel();
    else onCommit(next);
  };

  return (
    <span className="mlib-rename">
      <input
        ref={ref}
        className="input"
        value={value}
        aria-label={t.renameLabel(name)}
        aria-invalid={error ? true : undefined}
        onChange={(e) => setValue(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            done.current = true;
            onCancel();
          }
        }}
        onBlur={commit}
      />
      {error ? <span className="field__error" role="alert">{error}</span> : null}
    </span>
  );
}
