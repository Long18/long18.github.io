import { AUDIT_TABLES, NO_FILTERS, type AuditFilters } from './audit-data';
import { auditText } from './audit-text';

const t = auditText.filters;

/** Who, table, change, dates and a record search; every change reloads the feed. */
export function AuditFilterBar({ filters, onChange }: { filters: AuditFilters; onChange: (next: AuditFilters) => void }) {
  const set = (patch: Partial<AuditFilters>) => onChange({ ...filters, ...patch });
  const pick = <K extends keyof AuditFilters>(key: K, label: string, options: Record<string, string>) => (
    <select className="select" aria-label={label} value={filters[key]} onChange={(e) => set({ [key]: e.target.value })}>
      {Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );
  const tables = { '': t.anyTable, media: t.media, ...Object.fromEntries(AUDIT_TABLES.map((name) => [name, name])) };

  return (
    <div className="toolbar audit-filters" role="group" aria-label={t.label}>
      <input
        className="input"
        type="search"
        aria-label={t.search}
        placeholder={t.search}
        value={filters.search}
        onChange={(e) => set({ search: e.target.value })}
      />
      {pick('who', t.who, t.whos)}
      {pick('table', t.table, tables)}
      {pick('operation', t.operation, t.operations)}
      <input className="input" type="date" aria-label={t.from} value={filters.from} onChange={(e) => set({ from: e.target.value })} />
      <input className="input" type="date" aria-label={t.to} value={filters.to} onChange={(e) => set({ to: e.target.value })} />
      <button type="button" className="btn btn--sm" onClick={() => onChange(NO_FILTERS)}>
        {t.clear}
      </button>
    </div>
  );
}
