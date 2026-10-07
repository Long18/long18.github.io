import type { XpRuleRow } from '../../content/schema';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';
import { gameDesignText } from './game-design-text';
import { totalRuleXp } from './game-design-logic';

type RuleRecord = XpRuleRow & { id: string };

type XpRulesListProps = {
  rows: XpRuleRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  dragReorder: {
    onMoveRow: (id: string, delta: -1 | 1) => void;
    onDragTo: (ids: string[]) => void;
  };
};

export function XpRulesList({ rows, selectedId, onSelect, dragReorder }: XpRulesListProps) {
  const t = gameDesignText;
  const records: RuleRecord[] = rows.map((row) => ({ ...row, id: row.key }));
  const columns: TableColumn<RuleRecord>[] = [
    {
      id: 'rule',
      label: t.rule,
      sortable: false,
      getValue: (row) => row.label.en,
      render: (row) => <b>{row.label.en}</b>,
    },
    {
      id: 'event',
      label: 'Event',
      sortable: false,
      getValue: (row) => row.event_names.join(' '),
      render: (row) => row.event_names.map((name) => <code key={name}>{name} </code>),
    },
    { id: 'xp', label: t.xp, className: 'num', sortable: false, getValue: (row) => String(row.xp) },
    {
      id: 'counted',
      label: t.counted,
      sortable: false,
      getValue: (row) => t.countedLabels[row.counted],
    },
    {
      id: 'cap',
      label: t.cap,
      sortable: false,
      getValue: (row) => (row.cap_xp === null ? '' : String(row.cap_xp)),
      render: (row) => (row.cap_xp === null ? <span className="muted">—</span> : t.capCell(row.cap_xp)),
    },
    {
      id: 'status',
      label: t.status,
      sortable: false,
      getValue: (row) => (row.enabled ? t.on : t.off),
      render: (row) =>
        row.enabled ? (
          <span className="badge badge--live">{t.on}</span>
        ) : (
          <span className="badge badge--soon">{t.off}</span>
        ),
    },
  ];

  return (
    <ResourceTable
      rows={records}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      dragReorder={dragReorder}
      title={t.rulesTitle(rows.length, totalRuleXp(rows))}
      searchPlaceholder={t.searchRules}
    />
  );
}