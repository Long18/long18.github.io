import { useRef, useState } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import { deleteStorageObjects, uploadToMediaBucket } from '../media/upload-media';
import { exploreMapText } from './explore-map-text';

type ExploreMapModelPanelProps = {
  client: SupabaseClient;
  modelPath: string | null;
  onModelPath: (path: string | null) => void;
};

export function ExploreMapModelPanel({
  client,
  modelPath,
  onModelPath,
}: ExploreMapModelPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.glb')) {
      setError('Choose a .glb file.');
      return;
    }
    setBusy(true);
    setError(null);
    const path = 'explore/main/model.glb';
    const uploadErr = await uploadToMediaBucket(client, path, file);
    if (uploadErr) {
      setError(exploreMapText.uploadFailed);
      setBusy(false);
      return;
    }
    onModelPath(path);
    setBusy(false);
  };

  const onClear = async () => {
    if (!modelPath) return;
    setBusy(true);
    setError(null);
    const delErr = await deleteStorageObjects(client, [modelPath]);
    if (delErr) {
      setError(exploreMapText.saveFailed);
      setBusy(false);
      return;
    }
    onModelPath(null);
    setBusy(false);
  };

  return (
    <section className="form-stack">
      <h3 className="h3">{exploreMapText.modelTitle}</h3>
      <p className="note">{exploreMapText.modelHint}</p>
      {modelPath ? <p className="muted">{exploreMapText.modelPath}: {modelPath}</p> : null}
      <div className="toolbar">
        <button type="button" className="btn" disabled={busy} onClick={() => inputRef.current?.click()}>
          {exploreMapText.uploadModel}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={busy || !modelPath}
          onClick={() => void onClear()}
        >
          {exploreMapText.clearModel}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".glb,model/gltf-binary"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void onUpload(file);
          e.target.value = '';
        }}
      />
      {error ? <p className="note note--bad">{error}</p> : null}
    </section>
  );
}