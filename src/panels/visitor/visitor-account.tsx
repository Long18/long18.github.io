import { useState } from 'react';

import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { useVisitorStore } from '../../store/visitor-store';
import { signOutVisitor } from '../../visitor/visitor-actions';
import { loadVisitorAuth } from '../../visitor/visitor-auth-api';

/** Who is signed in, and the way out. */
export function VisitorAccount({ locale }: { locale: Locale }) {
  const email = useVisitorStore((state) => state.user?.email ?? '');
  const [busy, setBusy] = useState(false);
  return (
    <div className="sign-in">
      <p className="sign-in__lead">{visitorText(locale, 'account.signedIn', { email })}</p>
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
