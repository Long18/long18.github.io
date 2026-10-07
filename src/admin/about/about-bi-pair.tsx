import type { I18nOptionalText } from '../../content/schema';
import { adminText } from '../admin-text';

type AboutBiPairProps = {
  label: string;
  value: I18nOptionalText;
  onChange: (value: I18nOptionalText) => void;
  multiline?: boolean;
};

/** Port's `.bi`: the English and Vietnamese inputs side by side. */
export function AboutBiPair({ label, value, onChange, multiline = false }: AboutBiPairProps) {
  const sides = [
    { lang: 'EN', name: adminText.kit.i18nEnglish, text: value.en, next: (t: string) => ({ ...value, en: t }) },
    {
      lang: 'VI',
      name: adminText.kit.i18nVietnamese,
      text: value.vi ?? '',
      next: (t: string) => ({ ...value, vi: t || undefined }),
    },
  ];

  return (
    <div className="bi">
      {sides.map((side) => (
        <div
          key={side.lang}
          className="bi__side"
          data-lang={side.lang}
          data-empty={side.lang === 'VI' && !side.text.trim() ? true : undefined}
        >
          {multiline ? (
            <textarea
              className="textarea"
              aria-label={`${label}, ${side.name}`}
              value={side.text}
              onChange={(e) => onChange(side.next(e.target.value))}
            />
          ) : (
            <input
              className="input"
              type="text"
              aria-label={`${label}, ${side.name}`}
              value={side.text}
              onChange={(e) => onChange(side.next(e.target.value))}
            />
          )}
        </div>
      ))}
    </div>
  );
}
