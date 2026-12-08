import { useState } from 'react';

import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { useVisitorStore } from '../../store/visitor-store';
import { signOutVisitor } from '../../visitor/visitor-actions';
import { loadVisitorAuth } from '../../visitor/visitor-auth-api';

/** Who is signed in, a link to their progress page when given, and the way out. */
export function VisitorAccount({ locale, progressHref }: { locale: Locale; progressHref?: string }) {
  const email = useVisitorStore((state) => state.user?.email ?? '');
  const [busy, setBusy] = useState(false);
  return (
    <div className="sign-in">
      <p className="sign-in__lead">{visitorText(locale, 'account.signedIn', { email })}</p>
      {progressHref ? (
        <a className="sign-in__send" href={progressHref}>
          {visitorText(locale, 'menu.progress')}
        </a>
      ) : null}
      <button
        className="sign-in__provider"
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          signOutVisitor(loadVisitorAuth).finally(() => setBusy(false));
        }}
      >
        {visitorText(locale, 'account.signOut')}
      </button>
    </div>
  );
}
