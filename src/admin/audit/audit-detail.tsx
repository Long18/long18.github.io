import { canRevert, diffFields, type AuditEntry } from './audit-logic';
import { auditText } from './audit-text';

const t = auditText.detail;

type AuditDetailProps = { entry: AuditEntry; onRevert: () => void; onDelete: () => void };

/** What the entry changed, field by field, with Revert and Delete. */
export function AuditDetail({ entry, onRevert, onDelete }: AuditDetailProps) {
  const diffs = diffFields(entry);
  return (
    <div className="audit-detail">
      {diffs.length === 0 ? (
        <p className="muted">{t.none}</p>
      ) : (
        <table className="table audit-diff">
          <thead>
            <tr>
              <th scope="col">{t.field}</th>
              <th scope="col">{t.before}</th>
              <th scope="col">{t.after}</th>
            </tr>
          </thead>
          <tbody>
            {diffs.map((d) => (
              <tr key={d.field}>
                <th scope="row">{d.field}</th>
                <td>{d.before === null ? <span className="muted">-</span> : <del>{d.before}</del>}</td>
                <td>{d.after === null ? <span className="muted">-</span> : <ins>{d.after}</ins>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {entry.ip || entry.user_agent ? (
        <p className="muted audit-detail__client">
          {t.client}: {[entry.ip, entry.user_agent].filter(Boolean).join(' · ')}
        </p>
      ) : null}
      {entry.reverted_by !== null ? <p className="muted">{t.revertedBy}</p> : null}
      <div className="toolbar">
        {canRevert(entry) ? (
          <button type="button" className="btn btn--sm" onClick={onRevert}>
            {t.revert}
          </button>
        ) : null}
        <button type="button" className="btn btn--sm btn--danger" onClick={onDelete}>
          {t.delete}
        </button>
      </div>
    </div>
  );
}
