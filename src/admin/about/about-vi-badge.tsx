import type { I18nOptionalText } from '../../content/schema';
import { adminText } from '../admin-text';

import { aboutText } from './about-text';

type Texts = Array<I18nOptionalText | null | undefined>;

function isViMissing(texts: Texts): boolean {
  return texts.some((t) => t && t.en.trim() && !t.vi?.trim());
}

/** Port's Languages cell: "VI missing" or "EN + VI". */
export function AboutViBadge({ texts }: { texts: Texts }) {
  return isViMissing(texts) ? (
    <span className="badge badge--vi">{adminText.kit.viMissing}</span>
  ) : (
    <span className="badge badge--live">{aboutText.langComplete}</span>
  );
}
