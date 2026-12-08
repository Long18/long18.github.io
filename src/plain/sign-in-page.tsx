import { pagePath } from '../app/page-transition';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { visitorText } from '../i18n/visitor-messages';
import { SignInForm } from '../panels/visitor/sign-in-form';
import { VisitorAccount } from '../panels/visitor/visitor-account';
import { WaysToEarn } from '../panels/visitor/ways-to-earn';
import { useVisitorStore } from '../store/visitor-store';
import { PlainHud } from './plain-hud';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import '../styles/xp-sheet.css';

/**
 * `/sign-in/`: the XP sheet's form as a page. The email link returns to `/me/` (no redirect from here: the tracker's
 * unload beacon carries no token, so leaving right after sign-in would file `auth_signin_success` as a guest's).
 * Prerendered as the guest form; a signed-in visitor sees their account and a link to `/me/`.
 */
export function SignInPage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const signedIn = useVisitorStore((state) => state.user !== null);
  return (
    <PlainPageFrame
      title={visitorText(page.locale, signedIn ? 'menu.progress' : 'menu.signIn')}
      page={page}
      className="zero sign-in-page"
      hud={<PlainHud page={page} profile={snapshot.profile} />}
    >
      <div className="sign-in-page__body">
        {signedIn ? (
          <VisitorAccount locale={page.locale} progressHref={pagePath(page.locale, '/me/')} />
        ) : (
          <SignInForm locale={page.locale} redirectTo={pagePath(page.locale, '/me/')} />
        )}
        <WaysToEarn locale={page.locale} />
      </div>
    </PlainPageFrame>
  );
}
