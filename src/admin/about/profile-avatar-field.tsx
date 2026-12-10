import { useId, useRef, useState } from 'react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import { uploadToLibrary } from '../media-library/data/library-upload';
import { MediaError } from '../media-library/data/media-error';
import { mediaLibraryText } from '../media-library/media-library-text';
import { AssetPickerButton } from '../media-library/picker/asset-picker-button';
import { supabaseClient } from '../supabase-client';
import { AboutField } from './about-field';
import { aboutText } from './about-text';

type ProfileAvatarFieldProps = {
  avatarPath: string | null;
  onPath: (path: string | null) => void;
};

const PROFILE_DIRS = ['Profile'];
const profileDirs = async () => PROFILE_DIRS;

/** The avatar is a Media Library file (folder Profile): dropped, chosen, or picked from the library. */
export function ProfileAvatarField({ avatarPath, onPath }: ProfileAvatarFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const client = supabaseClient;
  const showPath = avatarPath?.trim();

  const pickFile = (file: File | undefined) => {
    if (!client || !file?.type.startsWith('image/')) return;
    setBusy(true);
    setError(null);
    uploadToLibrary(client, file, PROFILE_DIRS)
      .then((done) => onPath(done.url))
      .catch((e: unknown) => setError(mediaLibraryText.errors[e instanceof MediaError ? e.code : 'unknown']))
      .finally(() => setBusy(false));
  };

  return (
    <AboutField label={aboutText.avatar}>
      <div
        role="button"
        tabIndex={0}
        className="drop"
        aria-busy={busy}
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
          pickFile(e.dataTransfer.files?.[0]);
        }}
      >
        {busy ? (
          <b>{aboutText.avatarUploading}</b>
        ) : showPath ? (
          <div className="profile-avatar-preview">
            <MediaLoadReveal seed={showPath}>
              <img src={showPath} alt="" />
            </MediaLoadReveal>
          </div>
        ) : (
          <>
            <b>{aboutText.avatarEmpty}</b>
            <span>{aboutText.hints.avatarDrop}</span>
          </>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
      </div>
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}
      {client ? (
        <AssetPickerButton accept="image" uploadDirs={profileDirs} onPick={([file]) => file && onPath(file.url)} />
      ) : null}
    </AboutField>
  );
}
