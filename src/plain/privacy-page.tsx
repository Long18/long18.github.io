import { clearConsentState } from '../analytics/consent-gate';
import { privacyPolicy } from '../content/privacy/privacy-policy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { PlainHud } from './plain-hud';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import '../styles/privacy-page.css';

/** A line of copy with the contact address as a mail link. */
function WithMail({ text, email }: { text: string; email: string }) {
  const parts = text.split(email);
  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 ? <a href={`mailto:${email}`}>{email}</a> : null}
    </span>
  ));
}

/**
 * `/privacy/` (D70): what the site records, from `src/content/privacy/`. The banner links here, and the button below
 * forgets the consent choice so the banner asks again on reload.
 */
export function PrivacyPage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const { email, full_name: name } = snapshot.profile;
  const policy = privacyPolicy(page.locale, { name, email });
  return (
    <PlainPageFrame
      title={policy.title}
      page={page}
      className="zero privacy-page"
      hud={<PlainHud page={page} profile={snapshot.profile} />}
    >
      <div className="privacy">
        <p className="privacy__updated">{policy.updated}</p>
        <p className="zero__lead">{policy.intro}</p>
        {policy.sections.map((section) => (
          <section key={section.id} id={section.id} className="privacy__section">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text}>
                <WithMail text={text} email={email} />
              </p>
            ))}
            {section.items.length > 0 ? (
              <ul>
                {section.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
        <button
          className="privacy__review"
          type="button"
          onClick={() => {
            clearConsentState();
            window.location.reload();
          }}
        >
          {policy.review}
        </button>
      </div>
    </PlainPageFrame>
  );
}
