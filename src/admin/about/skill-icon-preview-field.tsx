import { useCallback, useEffect, useId, useState } from 'react';

import type { SkillRow } from '../../content/schema';

import { AboutField } from './about-field';
import { aboutText } from './about-text';
import { SkillIconGlyph } from './skill-icon-glyph';
import { simpleIconsSvgUrl, skillIconSlugFormatError } from './skill-icon-slug';

type SkillIconPreviewFieldProps = {
  draft: Pick<SkillRow, 'name' | 'icon' | 'mark'>;
  error?: string;
  onField: (path: string, value: unknown) => void;
  onIconInvalid: (blocked: boolean) => void;
};

function SkillIconSlugCheck({
  slug,
  onResult,
}: {
  slug: string;
  onResult: (missing: boolean) => void;
}) {
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) onResult(false);
    };
    img.onerror = () => {
      if (!cancelled) onResult(true);
    };
    img.src = simpleIconsSvgUrl(slug);
    return () => {
      cancelled = true;
    };
  }, [slug, onResult]);
  return null;
}

export function SkillIconPreviewField({
  draft,
  error,
  onField,
  onIconInvalid,
}: SkillIconPreviewFieldProps) {
  const uid = useId();
  const slug = draft.icon?.trim().toLowerCase() ?? '';
  const formatErr = skillIconSlugFormatError(draft.icon);
  const [cdnMissing, setCdnMissing] = useState(false);

  const onSlugResult = useCallback(
    (missing: boolean) => {
      setCdnMissing(missing);
      onIconInvalid(missing);
    },
    [onIconInvalid],
  );

  const onIconChange = (value: string | null) => {
    setCdnMissing(false);
    onField('icon', value);
    if (!value?.trim()) onIconInvalid(false);
    else if (skillIconSlugFormatError(value)) onIconInvalid(true);
  };

  const message =
    formatErr ?? (cdnMissing && slug ? `Simple Icons has no icon named “${slug}”.` : undefined);

  const blocked = Boolean(formatErr) || cdnMissing;

  useEffect(() => {
    if (!slug) onIconInvalid(false);
    else if (formatErr) onIconInvalid(true);
  }, [slug, formatErr, onIconInvalid]);

  return (
    <AboutField label={aboutText.iconShort} htmlFor={`${uid}-icon`} hint={aboutText.hints.skillIcon} error={error ?? message}>
      <div className="skill-icon-field">
        <span className="skill-preview" aria-hidden>
          <SkillIconGlyph name={draft.name} icon={draft.icon} mark={draft.mark} />
        </span>
        <input
          className="input"
          id={`${uid}-icon`}
          name="icon"
          value={draft.icon ?? ''}
          placeholder="unity"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={blocked ? true : undefined}
          onChange={(e) => onIconChange(e.target.value || null)}
        />
      </div>
      {slug && !formatErr ? <SkillIconSlugCheck key={slug} slug={slug} onResult={onSlugResult} /> : null}
    </AboutField>
  );
}