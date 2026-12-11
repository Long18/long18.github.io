import { useState } from 'react';

import '../admin-audit.css';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { showToast } from '../kit/toast-store';
import { supabaseClient } from '../supabase-client';
import { allAudit, deleteEntries, NO_FILTERS, revertEntry, type AuditFilters } from './audit-data';
import { AuditFilterBar } from './audit-filters';
import { auditCsv, entryKey, recordLabel, revertErrorText, type AuditEntry } from './audit-logic';
import { AuditTable } from './audit-table';
import { auditText } from './audit-text';
import { useAuditFeed } from './use-audit-feed';

const t = auditText;
const PURGE_DAYS = [30, 90, 180, 365];
const DAY = 86_400_000;

type Ask =
  | { kind: 'revert'; entry: AuditEntry }
  | { kind: 'delete'; entries: AuditEntry[] }
  | { kind: 'purge'; days: number }
  | { kind: 'all' };

/** The audit log (D89): every data change and Media Library action, with revert, delete and CSV. */
export function AuditSection() {
  const client = supabaseClient!;
  const [filters, setFilters] = useState<AuditFilters>(NO_FILTERS);
  const { current, loadMore, reload } = useAuditFeed(client, filters);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [days, setDays] = useState(90);
  const [ask, setAsk] = useState<Ask | null>(null);

  const changeFilters = (next: AuditFilters) => {
    setFilters(next);
    setSelected(new Set());
    setOpen(null);
  };
  const done = () => {
    setSelected(new Set());
    setOpen(null);
    reload();
  };

  const revert = async (entry: AuditEntry) => {
    const { error } = await revertEntry(client, entry.id);
    if (error) return showToast({ message: revertErrorText(error), tone: 'bad' });
    showToast({ message: t.toast.reverted });
    done();
  };
  const remove = async (entries: AuditEntry[], before: Date | 'all' | null) => {
    const { data, error } = await deleteEntries(client, entries, before);
    if (error) return showToast({ message: t.toast.deleteError, tone: 'bad' });
    showToast({ message: t.toast.deleted(Number(data ?? 0)) });
    done();
  };
  const exportCsv = async () => {
    const { data, error } = await allAudit(client, filters);
    if (error) return showToast({ message: t.error, tone: 'bad' });
    const href = URL.createObjectURL(new Blob([auditCsv(data, current?.names ?? new Map())], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = href;
    a.download = `audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 60_000);
  };

  const chosen = current?.rows.filter((e) => selected.has(entryKey(e))) ?? [];
  const confirm =
    ask?.kind === 'revert'
      ? { title: t.confirm.revertTitle, message: t.confirm.revertMessage(recordLabel(ask.entry)), label: t.confirm.revert, run: () => void revert(ask.entry) }
      : ask?.kind === 'delete'
        ? { title: t.confirm.deleteTitle(ask.entries.length), message: t.confirm.deleteMessage, label: t.confirm.delete, run: () => void remove(ask.entries, null) }
        : ask?.kind === 'purge'
          ? { title: t.confirm.purgeTitle(ask.days), message: t.confirm.deleteMessage, label: t.confirm.delete, run: () => void remove([], new Date(Date.now() - ask.days * DAY)) }
          : ask?.kind === 'all'
            ? { title: t.confirm.allTitle, message: t.confirm.allMessage, label: t.confirm.delete, run: () => void remove([], 'all') }
            : null;

  return (
    <div>
      <header className="adm-top">
        <div>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
      </header>
      <section className="card" aria-label={t.title}>
        <div className="card__head audit-head">
          <AuditFilterBar filters={filters} onChange={changeFilters} />
          <div className="toolbar audit-actions">
            {chosen.length ? (
              <>
                <span className="muted">{t.bulk.selected(chosen.length)}</span>
                <button type="button" className="btn btn--sm btn--danger" onClick={() => setAsk({ kind: 'delete', entries: chosen })}>
                  {t.bulk.delete}
                </button>
              </>
            ) : null}
            <select className="select" aria-label={t.bulk.olderThan} value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {PURGE_DAYS.map((n) => (
                <option key={n} value={n}>
                  {t.bulk.olderThan} {t.bulk.days(n)}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn--sm btn--danger" onClick={() => setAsk({ kind: 'purge', days })}>
              {t.bulk.purge}
            </button>
            <button type="button" className="btn btn--sm btn--danger" onClick={() => setAsk({ kind: 'all' })}>
              {t.bulk.all}
            </button>
            <button type="button" className="btn btn--sm" disabled={!current?.rows.length} onClick={() => void exportCsv()}>
              {t.export}
            </button>
          </div>
        </div>
        <div className="card__body audit-body" aria-busy={!current}>
          {!current ? (
            <p className="muted">{t.loading}</p>
          ) : current.error ? (
            <p className="note note--bad" role="alert">
              {t.error}
            </p>
          ) : current.rows.length === 0 ? (
            <p className="muted">{t.none}</p>
          ) : (
            <AuditTable
              rows={current.rows}
              names={current.names}
              selected={selected}
              onSelect={setSelected}
              open={open}
              onOpen={setOpen}
              onRevert={(entry) => setAsk({ kind: 'revert', entry })}
              onDelete={(entries) => setAsk({ kind: 'delete', entries })}
            />
          )}
          {current?.more ? (
            <button type="button" className="btn btn--sm" onClick={loadMore}>
              {t.more}
            </button>
          ) : null}
        </div>
      </section>
      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.title ?? ''}
        message={confirm?.message ?? ''}
        confirmLabel={confirm?.label}
        onConfirm={() => confirm?.run()}
        onCancel={() => setAsk(null)}
      />
    </div>
  );
}
