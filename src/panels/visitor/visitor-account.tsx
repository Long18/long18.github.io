import { useState } from 'react';

import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { useVisitorStore } from '../../store/visitor-store';
import { signOutVisitor } from '../../visitor/visitor-actions';
import { loadVisitorAuth } from '../../visitor/visitor-auth-api';
import { PersonAvatar } from './person-avatar';
import '../../styles/visitor-account.css';

/** Who is signed in (picture, name, email), a link to their progress page when given, and the way out. */
export function VisitorAccount({ locale, progressHref }: { locale: Locale; progressHref?: string }) {
  const user = useVisitorStore((state) => state.user);
  const email = user?.email ?? '';
  const [busy, setBusy] = useState(false);
  return (
    <div className="sign-in">
      <div className="sign-in__who">
        <PersonAvatar name={user?.name ?? email} url={user?.avatarUrl ?? null} className="sign-in__avatar" />
        <div>
          {user?.name ? <p className="sign-in__name">{user.name}</p> : null}
          <p className="sign-in__lead">{visitorText(locale, 'account.signedIn', { email })}</p>
        </div>
      </div>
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
