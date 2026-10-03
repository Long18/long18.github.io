import type { Locale } from '../../i18n';
import { loadVisitorClient } from '../../visitor/load-visitor-client';
import { applyMeSnapshot, wireMe } from './enhance-visitor-me';
import { signInRedirectIfSession, wireSignIn } from './enhance-visitor-sign-in';

type EnhanceVisitorOptions = {
  locale: Locale;
};

export async function enhanceVisitorPages(
  root: ParentNode,
  options: EnhanceVisitorOptions,
): Promise<void> {
  const client = await loadVisitorClient();
  if (!client) {
    return;
  }
  const { locale } = options;
  await Promise.all([
    wireSignIn(root, locale, client),
    wireMe(root, locale, client),
  ]);

  const { data } = await client.getSession();
  if (data.session) {
    client.noteAnonymousLinkGap();
    await client.loadSnapshot(locale);
    if (root.ownerDocument) {
      signInRedirectIfSession(root.ownerDocument, true);
    }
  }

  client.onAuthStateChange(async (signedIn) => {
    if (signedIn) {
      client.noteAnonymousLinkGap();
      await client.loadSnapshot(locale);
    }
    const me = root.querySelector('[data-visitor-me]');
    if (me) {
      const snapshot = await client.loadSnapshot(locale);
      const { data: sessionData } = await client.getSession();
      applyMeSnapshot(
        me,
        locale,
        snapshot,
        client,
        sessionData.session?.user,
      );
    }
  });
}