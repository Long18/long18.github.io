import type { ReactNode } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

import { adminText } from '../admin-text';
import { formatRequestedAt } from '../overview/publish-site';
import { usePublishSite } from '../overview/use-publish-site';
import { supabaseClient } from '../supabase-client';

function PublishButton({ client }: { client: SupabaseClient }) {
  const { publishState, publish } = usePublishSite(client);
  const t = adminText.overview;
  const busy = publishState.kind === 'pending';

  return (
    <>
      {publishState.kind === 'done' ? (
        <span className="muted">{t.buildRequestedAt(formatRequestedAt(publishState.requestedAt))}</span>
      ) : null}
      {publishState.kind === 'error' ? (
        <span className="muted" role="alert">
          {publishState.message}
        </span>
      ) : null}
      <button className="btn btn--primary" type="button" disabled={busy} onClick={() => void publish()}>
        {busy ? t.publishPending : t.publishButton}
      </button>
    </>
  );
}

type StoryToolbarProps = {
  intro: ReactNode;
  /** Buttons shown before Publish site. */
  actions?: ReactNode;
};

/** Port's panel-toolbar: an intro line, and Publish site as the primary action. */
export function StoryToolbar({ intro, actions }: StoryToolbarProps) {
  return (
    <div className="panel-toolbar">
      <p className="muted">{intro}</p>
      <div className="adm-actions">
        {actions}
        {supabaseClient ? <PublishButton client={supabaseClient} /> : null}
      </div>
    </div>
  );
}
