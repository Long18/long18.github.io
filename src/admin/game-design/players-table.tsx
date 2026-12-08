import { Link } from 'react-router';

import { PersonAvatar } from '../../panels/visitor/person-avatar';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';
import type { PlayerStatRow } from './game-design-logic';
import { formatLastSeen, toPlayerRow } from './game-design-logic';
import { gameDesignText } from './game-design-text';

type PlayerRecord = PlayerStatRow & { id: string };

type PlayersTableProps = {
  rows: PlayerStatRow[];
  onReset: (row: PlayerStatRow) => void;
};

export function PlayersTable({ rows, onReset }: PlayersTableProps) {
  const t = gameDesignText;
  const records: PlayerRecord[] = rows.map(toPlayerRow);

  const columns: TableColumn<PlayerRecord>[] = [
    {
      id: 'player',
      label: t.player,
      sortable: false,
      getValue: (row) => `${row.display_name} ${row.email ?? ''}`,
      render: (row) => (
        <span className="who who--inline">
          <PersonAvatar name={row.display_name} url={row.avatar_url ?? null} className="avatar avatar--sm" />
          <span className="cell-2">
            <b>{row.display_name}</b>
            {row.email ? <span className="muted">{row.email}</span> : null}
          </span>
        </span>
      ),
    },
    {
      id: 'level',
      label: t.level,
      className: 'num',
      getValue: (row) => String(row.level),
      render: (row) => t.levelCell(row.level),
    },
    { id: 'xp', label: t.xp, className: 'num', getValue: (row) => String(row.xp_total) },
    { id: 'read', label: t.read, className: 'num', getValue: (row) => String(row.projects_read) },
    { id: 'tried', label: t.tried, className: 'num', getValue: (row) => String(row.projects_tried) },
    {
      id: 'lastSeen',
      label: t.lastSeen,
      sortable: false,
      getValue: (row) => row.last_seen_at,
      render: (row) => <span className="muted">{formatLastSeen(row.last_seen_at)}</span>,
    },
    {
      id: 'actions',
      label: '',
      sortable: false,
      getValue: () => '',
      render: (row) => (
        <span className="adm-actions" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <Link className="btn btn--sm" to="/admin/insights?tab=journeys">
            {t.journey}
          </Link>
          <button className="btn btn--sm btn--danger" type="button" onClick={() => onReset(row)}>
            {t.resetXp}
          </button>
        </span>
      ),
    },
  ];

  if (records.length === 0) {
    return (
      <section className="card">
        <div className="card__head">
          <h2>{t.playersCardTitle}</h2>
        </div>
        <p className="muted">{t.noPlayers}</p>
      </section>
    );
  }

  return (
    <ResourceTable
      rows={records}
      columns={columns}
      selectedId={null}
      onSelect={() => {}}
      title={t.playersCardTitle}
      searchPlaceholder={t.searchPlayers}
    />
  );
}