import { csvCell } from '../kit/csv-cell';
import { auditText } from './audit-text';

/** One row of `audit_feed`: a data change from `audit_log` or a Media Library action from `media_audit_log`. */
export type AuditEntry = {
  source: 'data' | 'media';
  id: number;
  created_at: string;
  table_name: string;
  operation: string;
  record: string;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  changed_fields: string[] | null;
  actor_id: string | null;
  actor_role: 'owner' | 'user' | 'system';
  subject_id: string | null;
  reverted_from: number | null;
  reverted_by: number | null;
  ip: string | null;
  user_agent: string | null;
};

export type FieldDiff = { field: string; before: string | null; after: string | null };

/** The two logs number their rows apart, so an id alone is not unique in the feed. */
export const entryKey = (e: AuditEntry) => `${e.source}:${e.id}`;

const show = (value: unknown): string | null =>
  value === undefined ? null : typeof value === 'string' ? value : JSON.stringify(value);

/** An update shows the fields it changed; an insert (and a media entry) every field after; a delete every field before. */
export function diffFields(e: AuditEntry): FieldDiff[] {
  const before = e.old_data ?? {};
  const after = e.new_data ?? {};
  const fields = e.operation === 'UPDATE' && e.changed_fields ? e.changed_fields : Object.keys({ ...before, ...after });
  return fields.map((field) => ({ field, before: show(before[field]), after: show(after[field]) }));
}

const NAME_FIELDS = ['title', 'name', 'display_name', 'label', 'slug'] as const;

/** The row's name as a person reads it: a title, name or slug, an English label, else its key values. */
export function recordLabel(e: AuditEntry): string {
  const row = e.new_data ?? e.old_data ?? {};
  if (e.source === 'media') {
    const named = row.name ?? row.name_after ?? row.after;
    return typeof named === 'string' ? named : e.record || e.table_name;
  }
  if (e.table_name === 'audit_log') return auditText.deletedNote(Number(row.entries ?? 0) + Number(row.media_entries ?? 0));
  if (e.table_name === 'tracking') return auditText.visitsDeletedNote(Number(row.sessions ?? 0));
  for (const f of NAME_FIELDS) {
    const v = row[f];
    if (typeof v === 'string' && v) return v;
    if (v && typeof v === 'object' && typeof (v as { en?: unknown }).en === 'string') return (v as { en: string }).en;
  }
  try {
    return Object.values(JSON.parse(e.record) as Record<string, unknown>).map(String).join(' · ');
  } catch {
    return e.record;
  }
}

// owner and tracking are private (the owner list, Insights delete notes): owner_audit_revert refuses them.
const NOT_REVERTABLE = new Set(['audit_log', 'owner', 'tracking']);
export const canRevert = (e: AuditEntry) => e.source === 'data' && e.reverted_by === null && !NOT_REVERTABLE.has(e.table_name);

const t = auditText.revertErrors;

/** The reason owner_audit_revert gave, in words. */
export function revertErrorText(error: { message: string; code?: string }): string {
  if (error.message.includes('audit_row_missing')) return t.missing;
  if (error.message.includes('audit_already_reverted')) return t.already;
  if (error.message.includes('audit_not_revertable')) return t.notRevertable;
  if (error.code === '23505') return t.exists;
  if (error.code === '23503') return t.missingRef;
  return t.generic;
}

/** Who made the change: the account's name when known, else the role. */
export const actorName = (e: AuditEntry, names: Map<string, string>) =>
  (e.actor_id && names.get(e.actor_id)) || auditText.roles[e.actor_role];

export function auditCsv(rows: AuditEntry[], names: Map<string, string>): string {
  const head = ['when', 'source', 'table', 'operation', 'record', 'who', 'fields', 'reverted'];
  const lines = rows.map((e) =>
    [
      e.created_at,
      e.source,
      e.table_name,
      e.operation,
      recordLabel(e),
      `${actorName(e, names)} (${e.actor_role})`,
      diffFields(e).map((d) => d.field).join(' '),
      e.reverted_by === null ? '' : String(e.reverted_by),
    ]
      .map(csvCell)
      .join(','),
  );
  return [head.join(','), ...lines].join('\r\n') + '\r\n';
}
