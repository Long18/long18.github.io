import { useEffect, useState } from 'react';

import { pagePath } from '../app/page-transition';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { visitorText } from '../i18n/visitor-messages';
import { DeleteAccount } from '../panels/visitor/delete-account';
import { LevelSummary } from '../panels/visitor/level-summary';
import { QuestLog } from '../panels/visitor/quest-log';
import { VisitorAccount } from '../panels/visitor/visitor-account';
import { WaysToEarn } from '../panels/visitor/ways-to-earn';
import { useVisitorStore } from '../store/visitor-store';
import { useVisitorAwards } from '../visitor/use-visitor-awards';
import { deleteVisitorAccount } from '../visitor/visitor-actions';
import { loadVisitorAuth } from '../visitor/visitor-auth-api';
import { PlainHud } from './plain-hud';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import '../styles/xp-sheet.css';
import '../styles/me-page.css';

type Leaving = 'no' | 'deleting' | 'deleted';

/**
 * `/me/`: the signed-in visitor's player screen (D66): level, quest log, the rules still open, sign out and account
 * deletion. Prerendered empty; a guest is sent to `/sign-in/` once the session is known.
 */
export function MePage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const { locale } = page;
  const { ready, user, profile } = useVisitorStore();
  const awards = useVisitorAwards();
  const [leaving, setLeaving] = useState<Leaving>('no');

  useEffect(() => {
    if (ready && !user && leaving === 'no') window.location.replace(pagePath(locale, '/sign-in/'));
  }, [ready, user, leaving, locale]);

  const onDelete = () => {
    setLeaving('deleting');
    return deleteVisitorAccount(loadVisitorAuth).then(
      () => setLeaving('deleted'),
      (error: unknown) => {
        setLeaving('no');
        throw error;
      },
    );
  };

  return (
    <PlainPageFrame
      title={visitorText(locale, 'menu.progress')}
      page={page}
      className="zero me-page"
      hud={<PlainHud page={page} profile={snapshot.profile} />}
    >
      <div className="sign-in-page__body">
        {leaving === 'deleted' ? (
          <p className="me-page__deleted" role="status">
            {visitorText(locale, 'me.deleted')} <a href={pagePath(locale, '/')}>{visitorText(locale, 'me.home')}</a>
          </p>
        ) : user ? (
          <>
            <LevelSummary locale={locale} xp={profile?.xp_total ?? 0} />
            <QuestLog locale={locale} awards={awards} />
            <WaysToEarn
              locale={locale}
              earned={Array.isArray(awards) ? new Set(awards.map((award) => award.rule_key)) : undefined}
            />
            <VisitorAccount locale={locale} />
            <DeleteAccount locale={locale} onDelete={onDelete} />
          </>
        ) : null}
      </div>
    </PlainPageFrame>
  );
}
