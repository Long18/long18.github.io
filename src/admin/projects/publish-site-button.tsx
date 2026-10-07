import { adminText } from '../admin-text';
import { usePublishSite } from '../overview/use-publish-site';
import { supabaseClient } from '../supabase-client';

export function PublishSiteButton() {
  const { publishState, publish } = usePublishSite(supabaseClient!);
  const t = adminText.overview;
  const busy = publishState.kind === 'pending';

  return (
    <>
      <button className="btn btn--primary" type="button" disabled={busy} onClick={() => void publish()}>
        {busy ? t.publishPending : t.publishButton}
      </button>
      {publishState.kind === 'error' ? (
        <span className="muted" role="alert">
          {publishState.message}
        </span>
      ) : null}
    </>
  );
}
