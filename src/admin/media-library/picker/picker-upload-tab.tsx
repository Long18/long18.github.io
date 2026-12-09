import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { uploadToLibrary, type LibraryFile } from '../data/library-upload';
import { MediaError } from '../data/media-error';
import { mediaLibraryText as m } from '../media-library-text';
import { UploadButton } from '../upload/upload-button';
import { entriesFromDrop, filesFromEntries, type PickedFile } from '../upload/upload-entries';

type Line = { key: string; name: string; progress: number; state: 'uploading' | 'done' | 'failed'; note: string | null };

type PickerUploadTabProps = {
  client: SupabaseClient;
  dirs: () => Promise<string[]>;
  onUploaded: (file: LibraryFile) => void;
};

/** Upload into the field's folder (Projects/<slug>, Profile); each finished file is selected. */
export function PickerUploadTab({ client, dirs, onUploaded }: PickerUploadTabProps) {
  const [lines, setLines] = useState<Line[]>([]);
  const [target, setTarget] = useState<string[] | null>(null);
  useEffect(() => {
    let live = true;
    void dirs().then((d) => live && setTarget(d));
    return () => {
      live = false;
    };
  }, [dirs]);
  const patch = (key: string, change: Partial<Line>) =>
    setLines((all) => all.map((l) => (l.key === key ? { ...l, ...change } : l)));

  const send = (picked: PickedFile[]) => {
    if (!target) return;
    for (const { file } of picked) {
      const key = `${file.name}-${crypto.randomUUID()}`;
      setLines((all) => [...all, { key, name: file.name, progress: 0, state: 'uploading', note: null }]);
      uploadToLibrary(client, file, target, (progress) => patch(key, { progress }))
        .then((done) => {
          patch(key, { state: 'done', progress: 1, name: done.name });
          onUploaded(done);
        })
        .catch((error: unknown) =>
          patch(key, { state: 'failed', note: m.errors[error instanceof MediaError ? error.code : 'unknown'] }),
        );
    }
  };

  return (
    <div className="mlib-pick__upload">
      <div
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void filesFromEntries(entriesFromDrop(e.dataTransfer.items)).then(send);
        }}
      >
        {target ? (
          <>
            <p className="muted">{m.picker.uploadInto(target.join(' / '))}</p>
            <UploadButton onFiles={send} />
          </>
        ) : null}
      </div>
      <ul className="mlib-up-list" aria-live="polite">
        {lines.map((line) => (
          <li key={line.key} className="mlib-up" data-status={line.state}>
            <div className="mlib-up__line">
              <span className="mlib-up__name">{line.name}</span>
              <span className="mlib-up__status muted">
                {line.note ?? (line.state === 'done' ? m.picker.uploaded : line.state === 'failed' ? m.picker.failed : m.picker.uploading)}
              </span>
            </div>
            {line.state === 'uploading' ? (
              <progress className="mlib-up__bar" max={1} value={line.progress} aria-label={`${m.picker.uploading} ${line.name}`} />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
