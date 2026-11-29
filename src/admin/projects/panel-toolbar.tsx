import type { ReactNode } from 'react';

import { PublishSiteButton } from './publish-site-button';

type PanelToolbarProps = {
  intro: ReactNode;
  /** Buttons before Publish site. */
  children?: ReactNode;
};

/** Port's panel-toolbar: one line of help, then the actions with Publish site last. */
export function PanelToolbar({ intro, children }: PanelToolbarProps) {
  return (
    <div className="panel-toolbar">
      <p className="muted" style={{ margin: 0, maxWidth: 'var(--size-admin-measure)' }}>
        {intro}
      </p>
      <div className="adm-actions">
        {children}
        <PublishSiteButton />
      </div>
    </div>
  );
}
