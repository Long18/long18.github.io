import type { ProfileRow } from '../../content/schema';

import { AboutField } from './about-field';
import { aboutText } from './about-text';

type ResumeMode = 'none' | 'file' | 'url';

function resumeMode(row: ProfileRow): ResumeMode {
  if (row.resume_path?.trim()) return 'file';
  if (row.resume_url?.trim()) return 'url';
  return 'none';
}

type ProfileResumeCardProps = {
  draft: ProfileRow;
  errors: Record<string, string>;
  onField: (path: string, value: unknown) => void;
};

export function ProfileResumeCard({ draft, errors, onField }: ProfileResumeCardProps) {
  const mode = resumeMode(draft);
  const showSoon = mode === 'none';

  const setMode = (next: ResumeMode) => {
    if (next === 'none') {
      onField('resume_path', null);
      onField('resume_url', null);
      return;
    }
    if (next === 'file') {
      onField('resume_url', null);
      return;
    }
    onField('resume_path', null);
  };

  return (
    <section className="card">
      <div className="card__head">
        <h2>{aboutText.cards.resume}</h2>
        {showSoon ? <span className="badge badge--soon">{aboutText.comingSoon}</span> : null}
      </div>
      <div className="card__body">
        <div className="seg" role="group" aria-label={aboutText.cards.resume} style={{ marginBottom: 'var(--space-4)' }}>
          {(
            [
              ['none', aboutText.resumeNotYet],
              ['file', aboutText.resumeUpload],
              ['url', aboutText.resumeAddress],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              {label}
            </button>
          ))}
        </div>
        {mode === 'none' ? <p className="note">{aboutText.hints.resume}</p> : null}
        {mode === 'file' ? (
          <div className="drop" role="button" tabIndex={0}>
            <b>{aboutText.resumeDropTitle}</b>
            <span>{aboutText.resumeDropHint}</span>
          </div>
        ) : null}
        {mode === 'url' ? (
          <AboutField label={aboutText.resumeUrlLabel} htmlFor="profile-resume-url" hint={aboutText.hints.resumeUrl} error={errors.resume_url}>
            <input
              className="input"
              id="profile-resume-url"
              type="url"
              placeholder="https://"
              value={draft.resume_url ?? ''}
              onChange={(e) => onField('resume_url', e.target.value.trim() || null)}
            />
          </AboutField>
        ) : null}
      </div>
    </section>
  );
}