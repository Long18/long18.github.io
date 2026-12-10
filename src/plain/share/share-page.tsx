import { useEffect, useState } from 'react';
import { useParams } from 'react-router';

import { formatDate, readStoredLocale } from '../../i18n';
import { shareText, type ShareMessageKey } from '../../i18n/share-messages';
import { openShare, type ShareAnswer } from './share-api';
import { ShareFile } from './share-file';
import '../../styles/plain.css';
import '../../styles/share-page.css';

const PROBLEM: Partial<Record<ShareAnswer['status'], ShareMessageKey>> = {
  wrong_password: 'share.wrong',
  rate_limited: 'share.rateLimited',
  not_found: 'share.notFound',
  expired: 'share.expired',
  error: 'share.error',
};

/** `/s/<token>`: a file or folder the owner shared from the Media Library (D79). Never indexed. */
export function SharePage() {
  const { token = '' } = useParams();
  const [locale] = useState(readStoredLocale);
  const [answer, setAnswer] = useState<ShareAnswer | null>(null);
  const [asked, setAsked] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const say = (key: ShareMessageKey, values?: Record<string, string>) => shareText(locale, key, values);

  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.append(robots);
    // The first-paint backdrop from index.html covers the page until a screen hides it, as PlainScreen does.
    const backdrop = document.getElementById('fp-backdrop');
    if (backdrop) backdrop.hidden = true;
    document.documentElement.dataset.scene = 'light';
    return () => {
      robots.remove();
      if (backdrop) backdrop.hidden = false;
    };
  }, []);

  useEffect(() => {
    let live = true;
    void openShare(token, null).then((first) => live && setAnswer(first));
    return () => {
      live = false;
    };
  }, [token]);

  const title = answer?.status === 'ok' ? answer.name : say('share.lockedTitle');
  useEffect(() => {
    document.title = say('share.pageTitle', { name: title });
  });

  const unlock = async () => {
    setBusy(true);
    setAsked(true);
    setAnswer(await openShare(token, password));
    setBusy(false);
  };

  // A wrong password keeps the form; the other problems end the page.
  const needsPassword = answer?.status === 'password' || answer?.status === 'wrong_password';
  const problem = answer && !needsPassword ? PROBLEM[answer.status] : answer?.status === 'wrong_password' ? PROBLEM.wrong_password : undefined;

  return (
    <main id="main" className="plain share-page" aria-busy={!answer || busy}>
      <h1>{title}</h1>
      {!answer ? <p>{say('share.opening')}</p> : null}
      {problem ? (
        <p className="share-page__note" role={asked ? 'alert' : undefined}>
          {say(problem)}
        </p>
      ) : null}
      {needsPassword ? (
        <form
          className="share-page__lock"
          onSubmit={(e) => {
            e.preventDefault();
            if (password) void unlock();
          }}
        >
          <p>{say('share.passwordLead')}</p>
          <label>
            <span>{say('share.password')}</span>
            <input type="password" autoComplete="off" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" disabled={busy}>
            {say('share.open')}
          </button>
        </form>
      ) : null}
      {answer?.status === 'ok' ? (
        <>
          <p className="share-page__meta">
            {[
              answer.kind === 'folder' ? say('share.files', { count: String(answer.files.length) }) : null,
              answer.expires_at ? say('share.until', { date: formatDate(new Date(answer.expires_at), locale) }) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {answer.files.length === 0 ? <p>{say('share.empty')}</p> : null}
          <div className={answer.kind === 'folder' ? 'share-page__grid' : 'share-page__one'}>
            {answer.files.map((file) => (
              <ShareFile key={file.key} file={file} locale={locale} allowDownload={answer.allow_download} />
            ))}
          </div>
        </>
      ) : null}
      <p>
        <a href={locale === 'vi' ? '/vi/' : '/'}>{say('share.home')}</a>
      </p>
    </main>
  );
}
