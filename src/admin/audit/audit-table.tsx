import { Fragment } from 'react';

import { formatDateTime } from '../media-library/explorer/media-format';
import { AuditDetail } from './audit-detail';
import { actorName, entryKey, recordLabel, type AuditEntry } from './audit-logic';
import { auditText } from './audit-text';

const t = auditText;

type AuditTableProps = {
  rows: AuditEntry[];
  names: Map<string, string>;
  selected: Set<string>;
  onSelect: (next: Set<string>) => void;
  open: string | null;
  onOpen: (key: string | null) => void;
  onRevert: (entry: AuditEntry) => void;
  onDelete: (entries: AuditEntry[]) => void;
};

/** One row per entry, newest first; a row opens its field changes under it. */
export function AuditTable({ rows, names, selected, onSelect, open, onOpen, onRevert, onDelete }: AuditTableProps) {
  const allOn = rows.length > 0 && rows.every((e) => selected.has(entryKey(e)));
  const toggle = (key: string) => {
    const next = new Set(selected);
    if (!next.delete(key)) next.add(key);
    onSelect(next);
  };

  return (
    <table className="table audit-table">
      <thead>
        <tr>
          <th scope="col">
            <input
              type="checkbox"
              aria-label={t.selectAll}
              checked={allOn}
              onChange={() => onSelect(allOn ? new Set() : new Set(rows.map(entryKey)))}
            />
          </th>
          {(['when', 'who', 'change', 'table', 'record'] as const).map((c) => (
            <th key={c} scope="col">
              {t.columns[c]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((e) => {
          const key = entryKey(e);
          const label = recordLabel(e);
          const subject = e.subject_id && e.subject_id !== e.actor_id ? names.get(e.subject_id) : undefined;
          return (
            <Fragment key={key}>
              <tr data-open={open === key || undefined}>
                <td>
                  <input type="checkbox" aria-label={t.select(label)} checked={selected.has(key)} onChange={() => toggle(key)} />
                </td>
                <td className="audit-when">{formatDateTime(e.created_at)}</td>
                <td>
                  <span className="cell-2">
                    <b>{actorName(e, names)}</b>
                    {subject ? <span className="muted">{t.forVisitor(subject)}</span> : null}
                  </span>
                </td>
                <td>
                  <span className="badge" data-op={e.operation}>
                    {t.operations[e.operation] ?? e.operation.replaceAll('_', ' ')}
                  </span>
                  {e.reverted_from !== null ? <span className="badge badge--soon">{t.isRevert}</span> : null}
                  {e.reverted_by !== null ? <span className="badge">{t.reverted}</span> : null}
                </td>
                <td className="muted">{e.table_name}</td>
                <td>
                  <button
                    type="button"
                    className="audit-open"
                    aria-expanded={open === key}
                    aria-label={t.open(label)}
                    onClick={() => onOpen(open === key ? null : key)}
                  >
                    <span className="audit-open__label">{label}</span>
                    <span aria-hidden="true">{open === key ? '▴' : '▾'}</span>
                  </button>
                </td>
              </tr>
              {open === key ? (
                <tr className="audit-detail-row">
                  <td colSpan={6}>
                    <AuditDetail entry={e} onRevert={() => onRevert(e)} onDelete={() => onDelete([e])} />
                  </td>
                </tr>
              ) : null}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
