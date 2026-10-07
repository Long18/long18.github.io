import { useId, useRef } from 'react';

import { AboutField } from './about-field';
import { aboutText } from './about-text';

type ProfileAvatarFieldProps = {
  avatarPath: string | null;
  onPath: (path: string | null) => void;
};

export function ProfileAvatarField({ avatarPath, onPath }: ProfileAvatarFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const showPath = avatarPath?.trim();

  const pickFile = (file: File | undefined) => {
    if (file?.type.startsWith('image/')) onPath(file.name);
  };

  return (
    <AboutField label={aboutText.avatar}>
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
          pickFile(e.dataTransfer.files?.[0]);
        }}
      >
        {showPath ? (
          <div className="profile-avatar-preview">
            <img src={showPath.startsWith('http') ? showPath : showPath} alt="" />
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
          accept="image/*"
          className="sr-only"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
      </div>
    </AboutField>
  );
}