import type { I18nOptionalText } from '../../content/schema';

import { AboutBiPair } from './about-bi-pair';
import { AboutField } from './about-field';

type AboutBiFieldProps = {
  label: string;
  value: I18nOptionalText;
  onChange: (value: I18nOptionalText) => void;
  multiline?: boolean;
  hint?: string;
  error?: string;
};

export function AboutBiField({ label, value, onChange, multiline, hint, error }: AboutBiFieldProps) {
  return (
    <AboutField label={label} hint={hint} error={error}>
      <AboutBiPair label={label} value={value} onChange={onChange} multiline={multiline} />
    </AboutField>
  );
}
