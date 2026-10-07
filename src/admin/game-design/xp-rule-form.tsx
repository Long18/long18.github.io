import { useUpdate } from '@refinedev/core';
import { useState, type FormEvent } from 'react';

import { xpCountedSchema, xpRuleRowSchema, type XpCounted, type XpRuleRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { AboutBiPair } from '../about/about-bi-pair';
import { AboutField } from '../about/about-field';
import { gameDesignText } from './game-design-text';
import { parseEventNames } from './game-design-logic';

const RULE_META = { idColumnName: 'key' as const };
const COUNTED = xpCountedSchema.options;

type RuleDraft = {
  labelEn: string;
  labelVi: string;
  events: string;
  xp: string;
  counted: XpCounted;
  cap: string;
  enabled: boolean;
};

function draftFrom(row: XpRuleRow): RuleDraft {
  return {
    labelEn: row.label.en,
    labelVi: row.label.vi ?? '',
    events: row.event_names.join(', '),
    xp: String(row.xp),
    counted: row.counted,
    cap: row.cap_xp === null ? '' : String(row.cap_xp),
    enabled: row.enabled,
  };
}

/** Port's rule form: name, events, XP, counted, cap, and on/off. */
export function XpRuleForm({ row }: { row: XpRuleRow }) {
  const t = gameDesignText;
  const { mutateAsync, mutation } = useUpdate();
  const [draft, setDraft] = useState(() => draftFrom(row));
  const [error, setError] = useState<string | null>(null);
  const patch = (next: Partial<RuleDraft>) => setDraft((current) => ({ ...current, ...next }));

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cap = draft.cap.trim();
    const parsed = xpRuleRowSchema.safeParse({
      ...row,
      label: { en: draft.labelEn.trim(), ...(draft.labelVi.trim() ? { vi: draft.labelVi.trim() } : {}) },
      event_names: parseEventNames(draft.events),
      xp: Number(draft.xp),
      counted: draft.counted,
      cap_xp: cap === '' ? null : Number(cap),
      enabled: draft.enabled,
    });
    if (!parsed.success) {
      setError(t.saveError);
      return;
    }
    setError(null);
    void mutateAsync({
      resource: 'xp_rule',
      id: row.key,
      values: {
        label: parsed.data.label,
        event_names: parsed.data.event_names,
        xp: parsed.data.xp,
        counted: parsed.data.counted,
        cap_xp: parsed.data.cap_xp,
        enabled: parsed.data.enabled,
      },
      meta: RULE_META,
    }).catch(() => setError(t.saveError));
  };

  return (
    <form onSubmit={onSubmit}>
      <AboutField label={t.name}>
        <AboutBiPair
          label={t.name}
          value={{ en: draft.labelEn, vi: draft.labelVi || undefined }}
          onChange={(value) => patch({ labelEn: value.en, labelVi: value.vi ?? '' })}
        />
      </AboutField>
      <AboutField label={t.events} hint={t.eventsHint}>
        <input className="input" value={draft.events} onChange={(e) => patch({ events: e.target.value })} />
      </AboutField>
      <div className="row">
        <AboutField label={t.xp}>
          <input className="input" type="number" min={1} value={draft.xp} onChange={(e) => patch({ xp: e.target.value })} />
        </AboutField>
        <AboutField label={t.counted}>
          <select className="select" value={draft.counted} onChange={(e) => patch({ counted: e.target.value as XpCounted })}>
            {COUNTED.map((counted) => (
              <option key={counted} value={counted}>{t.countedLabels[counted]}</option>
            ))}
          </select>
        </AboutField>
      </div>
      <AboutField label={t.capField}>
        <input
          className="input"
          type="number"
          min={1}
          placeholder={t.capNone}
          value={draft.cap}
          onChange={(e) => patch({ cap: e.target.value })}
        />
      </AboutField>
      <label className="switch">
        <input type="checkbox" checked={draft.enabled} onChange={(e) => patch({ enabled: e.target.checked })} />
        {draft.enabled ? t.on : t.off}
      </label>
      {error ? <p className="field__error" role="alert">{error}</p> : null}
      <div className="adm-actions">
        <button className="btn btn--primary" type="submit" disabled={mutation.isPending}>{adminText.kit.save}</button>
        <button className="btn" type="button" disabled={mutation.isPending} onClick={() => { setDraft(draftFrom(row)); setError(null); }}>
          {adminText.kit.discard}
        </button>
      </div>
    </form>
  );
}
