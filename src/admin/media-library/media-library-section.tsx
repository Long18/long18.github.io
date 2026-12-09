import { SkeletonTable } from '../kit/skeleton-table';
import { useMediaLibrary } from './data/use-media-library';
import { MediaExplorer } from './explorer/media-explorer';
import { mediaLibraryText as t } from './media-library-text';

/** /admin/media: the Media Library. */
export function MediaLibrarySection() {
  const { client, index, trash, error, refresh } = useMediaLibrary();
  return (
    <>
      <header className="adm-top">
        <div>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
      </header>
      {error || !client ? (
        <p className="note note--bad" role="alert">
          {t.loadError}
        </p>
      ) : index ? (
        <MediaExplorer client={client} index={index} trash={trash} refresh={refresh} />
      ) : (
        <SkeletonTable label={t.loading} columns={6} rows={8} />
      )}
    </>
  );
}
