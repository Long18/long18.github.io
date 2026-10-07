import { useId, useState } from 'react';

import { gameSettingRowSchema, type GameSettingRow } from '../../content/schema';
import { gameDesignText } from './game-design-text';

type XpRulesToolbarProps = {
  setting: GameSettingRow | undefined;
  saving: boolean;
  onNewRule: () => void;
  onSaveRules: (dailyCap: number) => void;
};

export function XpRulesToolbar({ setting, saving, onNewRule, onSaveRules }: XpRulesToolbarProps) {
  const uid = useId();
  const t = gameDesignText;
  const savedCap = setting?.daily_xp_cap ?? 500;
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(savedCap);
  const parsed = gameSettingRowSchema.shape.daily_xp_cap.safeParse(Number(value));

  return (
    <div className="panel-toolbar">
      <label className="inline-field" htmlFor={`${uid}-cap`}>
        {t.dailyCap}
        <input
          id={`${uid}-cap`}
          className="input input--num"
          type="number"
          min={0}
          step={50}
          value={value}
          aria-invalid={!parsed.success}
          onChange={(e) => setDraft(e.target.value)}
        />
        {t.xpUnit}
      </label>
      <div className="adm-actions">
        <button className="btn" type="button" onClick={onNewRule}>
          {t.newRule}
        </button>
        <button
          className="btn btn--primary"
          type="button"
          disabled={!parsed.success || saving}
          onClick={() => {
            if (!parsed.success) return;
            onSaveRules(parsed.data);
            setDraft(null);
          }}
        >
          {t.saveRules}
        </button>
      </div>
    </div>
  );
}