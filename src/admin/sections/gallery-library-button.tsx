import type { LibraryFile } from '../media-library/data/library-upload';
import { projectDirs } from '../media-library/data/library-upload';
import { AssetPickerButton } from '../media-library/picker/asset-picker-button';
import { supabaseClient } from '../supabase-client';

/** Pick several library files at once for a gallery. */
export function GalleryLibraryButton({
  projectId,
  disabled,
  onFiles,
}: {
  projectId: string;
  disabled?: boolean;
  onFiles: (files: LibraryFile[]) => void;
}) {
  const client = supabaseClient;
  if (!client) return null;
  return (
    <AssetPickerButton
      accept="media"
      multiple
      disabled={disabled}
      uploadDirs={() => projectDirs(client, projectId)}
      onPick={onFiles}
    />
  );
}
