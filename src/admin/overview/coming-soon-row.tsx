import { Link } from 'react-router';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { ComingSoonItem } from './coming-soon';
import { displayFieldBadges } from './coming-soon';
import { overviewText } from './overview-text';

type ComingSoonRowProps = {
  item: ComingSoonItem;
};

export function ComingSoonRow({ item }: ComingSoonRowProps) {
  const badges = displayFieldBadges(item.fields);
  const lead = item.coverUrl ? (
    <MediaLoadReveal seed={item.editHref} className="thumb-sm">
      <img src={item.coverUrl} alt="" loading="lazy" />
    </MediaLoadReveal>
  ) : (
    <b className="avatar avatar--sm" aria-hidden>
      {item.title.trim().charAt(0).toUpperCase() || '·'}
    </b>
  );

  return (
    <tr>
      <td>
        <div className="who">
          <span className="who__lead">{lead}</span>
          <span className="who__main">
            <span className="who__name">{item.title}</span>
            <code>{item.kind}</code>
          </span>
          <span className="who__meta">
            {badges.map((field) => (
              <span key={field} className="badge badge--soon">
                {field}
              </span>
            ))}
            <Link to={item.editHref} className="btn btn--sm">
              {overviewText.edit}
            </Link>
          </span>
        </div>
      </td>
    </tr>
  );
}