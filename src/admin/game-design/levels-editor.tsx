import { useUpdate } from '@refinedev/core';
import { useState, type CSSProperties } from 'react';

import { xpLevelRowSchema, type XpLevelRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { curvePercent, levelError } from './game-design-logic';
import { gameDesignText } from './game-design-text';

const LEVEL_META = { idColumnName: 'level' as const };

type LevelDraft = { level: number; xp: string; titleEn: string; titleVi: string };

function draftsFrom(rows: XpLevelRow[]): LevelDraft[] {
  return rows.map((row) => ({
    level: row.level,
    xp: String(row.xp_required),
    titleEn: row.title.en,
    titleVi: row.title.vi ?? '',
  }));
}

function parsedRows(drafts: LevelDraft[]): XpLevelRow[] | null {
  const parsed = drafts.map((draft) =>
    xpLevelRowSchema.safeParse({
      level: draft.level,
      xp_required: Number(draft.xp),
      title: { en: draft.titleEn.trim(), ...(draft.titleVi.trim() ? { vi: draft.titleVi.trim() } : {}) },
    }),
  );
  if (parsed.some((row) => !row.success)) return null;
  return parsed.flatMap((row) => (row.success ? [row.data] : []));
}

export function LevelsEditor({ rows, onSaved }: { rows: XpLevelRow[]; onSaved: () => void }) {
  const t = gameDesignText;
  const { mutateAsync, mutation } = useUpdate();
  const [drafts, setDrafts] = useState<LevelDraft[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const view = drafts ?? draftsFrom(rows);
  const max = Math.max(0, ...view.map((draft) => Number(draft.xp) || 0));

  const patch = (level: number, next: Partial<LevelDraft>) => {
    setDrafts((view ?? draftsFrom(rows)).map((draft) => (draft.level === level ? { ...draft, ...next } : draft)));
  };

  const onSave = () => {
    const next = parsedRows(view);
    const problem = next ? levelError(next) : 'parse';
    if (!next || problem) {
      setError(problem && problem !== 'parse' ? t.levelErrors[problem] : t.saveError);
      return;
    }
    setError(null);
    const changed = next.filter((row) => {
      const saved = rows.find((item) => item.level === row.level);
      return (
        !saved ||
        Number(saved.xp_required) !== row.xp_required ||
        saved.title.en !== row.title.en ||
        (saved.title.vi ?? '') !== (row.title.vi ?? '')
      );
    });
    void Promise.all(
      changed.map((row) =>
        mutateAsync({
          resource: 'xp_level',
          id: row.level,
          values: { xp_required: row.xp_required, title: row.title },
          meta: LEVEL_META,
        }),
      ),
    )
      .then(() => {
        setDrafts(null);
        setSavedNote(t.levelsSaved);
        onSaved();
      })
      .catch(() => setError(t.saveError));
  };

  return (
    <>
      <div className="panel-toolbar">
        <p className="muted" style={{ margin: 0 }}>
          {t.levelsNote}
        </p>
        <div className="adm-actions">
          <button className="btn btn--primary" type="button" disabled={mutation.isPending} onClick={onSave}>
            {t.saveLevels}
          </button>
        </div>
      </div>
      {savedNote ? (
        <p className="note" role="status">
          {savedNote}
        </p>
      ) : null}
      <section className="card">
        <table className="table cards levels">
          <thead>
            <tr>
              <th>{t.level}</th>
              <th>{t.xpRequired}</th>
              <th>{t.titleEn}</th>
              <th>{t.titleVi}</th>
              <th>{t.curve}</th>
            </tr>
          </thead>
          <tbody>
            {view.map((draft) => {
              const w = curvePercent(Number(draft.xp) || 0, max);
              return (
                <tr key={draft.level}>
                  <td className="num">
                    <b>{draft.level}</b>
                  </td>
                  <td>
                    <input
                      className="input input--num"
                      type="number"
                      min={0}
                      step={10}
                      readOnly={draft.level === 1}
                      aria-label={t.forLevel(t.xpRequired, draft.level)}
                      value={draft.xp}
                      onChange={(e) => patch(draft.level, { xp: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      aria-label={t.forLevel(t.titleEn, draft.level, adminText.kit.i18nEnglish)}
                      value={draft.titleEn}
                      onChange={(e) => patch(draft.level, { titleEn: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      aria-label={t.forLevel(t.titleEn, draft.level, adminText.kit.i18nVietnamese)}
                      placeholder={adminText.kit.i18nVietnamese}
                      value={draft.titleVi}
                      onChange={(e) => patch(draft.level, { titleVi: e.target.value })}
                    />
                  </td>
                  <td>
                    <span className="rank__bar" style={{ '--w': `${w}%` } as CSSProperties} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {error ? (
          <p className="field__error" role="alert">
            {error}
          </p>
        ) : null}
      </section>
    </>
  );
}