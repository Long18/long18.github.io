import { useState, type FormEvent } from 'react';

import { xpCountedSchema, xpRuleRowSchema, type XpCounted, type XpRuleRow } from '../../content/schema';
import { adminText } from '../admin-text';
import { AboutBiPair } from '../about/about-bi-pair';
import { AboutField } from '../about/about-field';
import { gameDesignText } from './game-design-text';
import { parseEventNames } from './game-design-logic';

const COUNTED = xpCountedSchema.options;

type XpRuleCreateViewProps = {
  sort: number;
  busy: boolean;
  onSave: (row: XpRuleRow) => void;
};

export function XpRuleCreateView({ sort, busy, onSave }: XpRuleCreateViewProps) {
  const t = gameDesignText;
  const [key, setKey] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [labelVi, setLabelVi] = useState('');
  const [events, setEvents] = useState('');
  const [xp, setXp] = useState('10');
  const [counted, setCounted] = useState<XpCounted>('once');
  const [cap, setCap] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = xpRuleRowSchema.safeParse({
      key: key.trim(),
      label: { en: labelEn.trim(), ...(labelVi.trim() ? { vi: labelVi.trim() } : {}) },
      event_names: parseEventNames(events),
      xp: Number(xp),
      counted,
      cap_xp: cap.trim() === '' ? null : Number(cap),
      enabled,
      sort,
    });
    if (!parsed.success) {
      setError(t.saveError);
      return;
    }
    setError(null);
    onSave(parsed.data);
  };

  return (
    <form onSubmit={onSubmit}>
      <AboutField label={t.key}>
        <input className="input" value={key} required onChange={(e) => setKey(e.target.value)} />
      </AboutField>
      <AboutField label={t.name}>
        <AboutBiPair
          label={t.name}
          value={{ en: labelEn, vi: labelVi || undefined }}
          onChange={(value) => {
            setLabelEn(value.en);
            setLabelVi(value.vi ?? '');
          }}
        />
      </AboutField>
      <AboutField label={t.events} hint={t.eventsHint}>
        <input className="input" value={events} onChange={(e) => setEvents(e.target.value)} />
      </AboutField>
      <div className="row">
        <AboutField label={t.xp}>
          <input className="input" type="number" min={1} value={xp} onChange={(e) => setXp(e.target.value)} />
        </AboutField>
        <AboutField label={t.counted}>
          <select className="select" value={counted} onChange={(e) => setCounted(e.target.value as XpCounted)}>
            {COUNTED.map((item) => (
              <option key={item} value={item}>
                {t.countedLabels[item]}
              </option>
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
          value={cap}
          onChange={(e) => setCap(e.target.value)}
        />
      </AboutField>
      <label className="switch">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        {enabled ? t.on : t.off}
      </label>
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="adm-actions">
        <button className="btn btn--primary" type="submit" disabled={busy}>
          {adminText.kit.save}
        </button>
      </div>
    </form>
  );
}