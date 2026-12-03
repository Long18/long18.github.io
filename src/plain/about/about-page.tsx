import type { CSSProperties } from 'react';

import { stageCopy } from '../../content/stage-copy';
import type { ContentSnapshot } from '../../content/snapshot/snapshot-types';
import { playerData } from '../../engine/stages/player/player-data';
import { translate } from '../../i18n/messages';
import { PlainContact } from '../plain-contact';
import { PlainHud } from '../plain-hud';
import type { PlainPage } from '../plain-page-list';
import { PlainPageFrame } from '../plain-page-frame';
import { levelProgress } from './level';
import { QuestLog } from './quest-log';
import { ShippedShelf } from './shipped-shelf';
import { SkillOrbit } from './skill-orbit';
import '../../styles/about-page.css';

/**
 * About as the player's screen (D53): the portrait with its skills in orbit, the name, a level with its XP bar and the
 * contact chips, then the shipped shelf and the quest log (the résumé).
 */
export function AboutPage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const { locale } = page;
  const { profile } = snapshot;
  const player = stageCopy(snapshot, locale, 'player');
  const today = new Date();
  const progress = levelProgress(snapshot.experience.map((row) => row.started_on), today);
  return (
    <PlainPageFrame
      title={profile.full_name}
      page={page}
      className="zero about"
      level={`${translate(locale, 'plain.about.player')} · ${profile.role}`}
      hud={<PlainHud page={page} profile={profile} />}
    >
      <p className="about__level">
        <span className="label">{translate(locale, 'plain.about.level')}</span>
        <b className="about__level-value">{playerData(snapshot, today).years}</b>
        <span className="about__xp" aria-hidden="true">
          <span style={{ '--fill': progress } as CSSProperties} />
        </span>
        <span className="label">{profile.location}</span>
      </p>
      <p className="zero__lead">
        <span>{player.headline}</span> <span>{player.subtitle}</span>
      </p>
      <PlainContact profile={profile} locale={locale} />
      <SkillOrbit
        skills={snapshot.skills}
        avatar={profile.avatar_path ?? `${import.meta.env.BASE_URL}icons/icon-512.png`}
        label={translate(locale, 'plain.about.skills')}
      />
      <p className="zero__statement">{player.statement || profile.statement}</p>
      <ShippedShelf snapshot={snapshot} locale={locale} />
      <QuestLog snapshot={snapshot} locale={locale} />
    </PlainPageFrame>
  );
}
