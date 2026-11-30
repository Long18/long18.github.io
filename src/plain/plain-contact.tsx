import type { ResolvedProfile } from '../content/snapshot/snapshot-types';
import { translate, type Locale } from '../i18n/messages';
import { formatBirthday, telHref } from './contact-format';

/** Phone and birthday from the profile; each line shows only when the owner filled it in. */
export function PlainContact({ profile, locale }: { profile: ResolvedProfile; locale: Locale }) {
  if (!profile.phone && !profile.birthday) return null;
  return (
    <dl className="stats ink-card">
      {profile.phone ? (
        <div>
          <dt>{translate(locale, 'plain.phone')}</dt>
          <dd><a href={telHref(profile.phone)}>{profile.phone}</a></dd>
        </div>
      ) : null}
      {profile.birthday ? (
        <div>
          <dt>{translate(locale, 'plain.birthday')}</dt>
          <dd><time dateTime={profile.birthday}>{formatBirthday(profile.birthday, locale)}</time></dd>
        </div>
      ) : null}
    </dl>
  );
}
