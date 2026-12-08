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
 * `/sign-in/`: the XP sheet's form as a page, for a link from anywhere and for the email link's return. It is
 * prerendered as the guest form; a signed-in visitor sees their account once the session is read.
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
        {signedIn ? <VisitorAccount locale={page.locale} /> : <SignInForm locale={page.locale} />}
        <WaysToEarn locale={page.locale} />
      </div>
    </PlainPageFrame>
  );
}
