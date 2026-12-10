import { Link } from 'react-router';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import { projectDownloadsLine } from './stage-preview-data';
import type { StagePreviewBundle } from './use-stage-ref-options';
import { storyText } from './story-text';

type StagePreviewProps = {
  stageId: string;
  preview: StagePreviewBundle;
};

export function StagePreview({ stageId, preview }: StagePreviewProps) {
  const t = storyText.stageContent;
  const profile = preview.profile;

  if (stageId === 'press-start' && profile) {
    return (
      <p className="stage__line">
        <b>{profile.display_name}</b> · {profile.role.en}
      </p>
    );
  }

  if (stageId === 'player' && profile) {
    return (
      <p className="stage__line">
        <b>{profile.full_name}</b> · {t.roleIn(profile.role.en, profile.location.en)}. {profile.statement.en}
      </p>
    );
  }

  if (stageId === 'shipped') {
    const picks = preview.featuredPicks;
    if (picks.length === 0) return <p className="stage__line muted">{t.previewGap}</p>;
    return (
      <ul className="picks">
        {picks.map(({ project, cover, order, total }) => (
          <li key={project.id}>
            <Link className="pick" to="/admin/projects" aria-label={project.title}>
              {cover ? (
                <MediaLoadReveal seed={project.id}>
                  <img src={cover} alt="" loading="lazy" />
                </MediaLoadReveal>
              ) : (
                <span className="pick__order" aria-hidden />
              )}
              <span className="pick__order">{t.pickOrder(order, total)}</span>
              <b>{project.title}</b>
              {project.published ? (
                <span className="muted">{projectDownloadsLine(project) ?? project.outcome?.en ?? ''}</span>
              ) : (
                <span className="badge badge--soon">{t.comingSoon}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  if (stageId === 'stack') {
    const chips = preview.stackChips;
    if (chips.length === 0) return <p className="stage__line muted">{t.previewGap}</p>;
    return (
      <ul className="chips">
        {chips.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    );
  }

  if (stageId === 'explore') {
    return (
      <ul className="chips">
        {preview.exploreChips.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
    );
  }

  return null;
}