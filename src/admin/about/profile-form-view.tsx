import type { ReactNode } from 'react';

import type { ProfileRow } from '../../content/schema';

import { AboutBiField } from './about-bi-field';
import { AboutField } from './about-field';
import { AboutFormActions } from './about-form-actions';
import { aboutText } from './about-text';
import { ProfileAvatarField } from './profile-avatar-field';
import { ProfileLinksInput } from './profile-links-input';
import { ProfileResumeCard } from './profile-resume-card';

type ProfileFormViewProps = {
  draft: ProfileRow;
  errors: Record<string, string>;
  busy?: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
};

function ProfileCard({ title, caption, children }: { title: string; caption?: string; children: ReactNode }) {
  return (
    <section className="card">
      <div className="card__head">
        <h2>{title}</h2>
        {caption ? (
          <span className="muted" style={{ fontSize: 'var(--text-caption)' }}>
            {caption}
          </span>
        ) : null}
      </div>
      <div className="card__body">{children}</div>
    </section>
  );
}

export function ProfileFormView({ draft, errors, busy, onField, onSave, onDiscard }: ProfileFormViewProps) {
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <ProfileCard title={aboutText.cards.identity} caption={aboutText.cards.identityCaption}>
          <div className="row">
            <AboutField
              label={aboutText.displayName}
              htmlFor="profile-display_name"
              hint={aboutText.hints.displayName}
              error={errors.display_name}
            >
              <input
                className="input"
                id="profile-display_name"
                value={draft.display_name}
                onChange={(e) => onField('display_name', e.target.value)}
              />
            </AboutField>
            <AboutField
              label={aboutText.fullName}
              htmlFor="profile-full_name"
              hint={aboutText.hints.fullName}
              error={errors.full_name}
            >
              <input
                className="input"
                id="profile-full_name"
                value={draft.full_name}
                onChange={(e) => onField('full_name', e.target.value)}
              />
            </AboutField>
          </div>
          <AboutBiField
            label={aboutText.role}
            value={draft.role}
            error={errors.role}
            onChange={(v) => onField('role', v)}
          />
          <AboutBiField
            label={aboutText.location}
            value={draft.location}
            error={errors.location}
            onChange={(v) => onField('location', v)}
          />
          <AboutBiField
            multiline
            label={aboutText.statement}
            value={draft.statement}
            hint={aboutText.hints.statement}
            error={errors.statement}
            onChange={(v) => onField('statement', v)}
          />
          <ProfileAvatarField
            avatarPath={draft.avatar_path}
            onPath={(path) => onField('avatar_path', path)}
          />
        </ProfileCard>
        <div>
          <ProfileResumeCard draft={draft} errors={errors} onField={onField} />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <ProfileCard title={aboutText.cards.contact} caption={aboutText.cards.contactCaption}>
              <AboutField label={aboutText.email} htmlFor="profile-email" hint={aboutText.hints.email} error={errors.email}>
                <input
                  className="input"
                  id="profile-email"
                  type="email"
                  placeholder="Moved from the old site at migration"
                  value={draft.email}
                  onChange={(e) => onField('email', e.target.value)}
                />
              </AboutField>
              <div className="row">
                <AboutField label={aboutText.phone} htmlFor="profile-phone" hint={aboutText.hints.phone} error={errors.phone}>
                  <input
                    className="input"
                    id="profile-phone"
                    type="tel"
                    value={draft.phone ?? ''}
                    onChange={(e) => onField('phone', e.target.value || null)}
                  />
                </AboutField>
                <AboutField
                  label={aboutText.birthday}
                  htmlFor="profile-birthday"
                  hint={aboutText.hints.birthday}
                  error={errors.birthday}
                >
                  <input
                    className="input"
                    id="profile-birthday"
                    type="date"
                    value={draft.birthday ?? ''}
                    onChange={(e) => onField('birthday', e.target.value || null)}
                  />
                </AboutField>
              </div>
              <AboutField label={aboutText.links} hint={aboutText.hints.linksMigration}>
                <ProfileLinksInput links={draft.links} onChange={(links) => onField('links', links)} />
              </AboutField>
            </ProfileCard>
          </div>
        </div>
      </div>
      <AboutFormActions busy={busy} onDiscard={onDiscard} />
    </form>
  );
}