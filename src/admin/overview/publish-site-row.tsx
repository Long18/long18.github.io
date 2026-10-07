import { Link } from 'react-router';

import type { EditedSinceRow } from './edited-since';
import { formatRelativeTime } from './overview-time';
import { overviewText } from './overview-text';

type PublishSiteRowProps = {
  row: EditedSinceRow;
};

export function PublishSiteRow({ row }: PublishSiteRowProps) {
  const lead = row.coverUrl ? (
    <img className="thumb-sm" src={row.coverUrl} alt="" loading="lazy" />
  ) : (
    <b className="avatar avatar--sm" aria-hidden>
      {(row.avatarLetter ?? row.name.trim().charAt(0).toUpperCase()) || '·'}
    </b>
  );

  return (
    <tr>
      <td>
        <div className="who">
          <span className="who__lead">{lead}</span>
          <span className="who__main">
            <span className="who__name">{row.name}</span>
            <code>{row.kind}</code>
          </span>
          <span className="who__meta">
            <span className="muted">{formatRelativeTime(row.updatedAt)}</span>
            <Link to={row.editHref} className="btn btn--sm">
              {overviewText.edit}
            </Link>
          </span>
        </div>
      </td>
    </tr>
  );
}