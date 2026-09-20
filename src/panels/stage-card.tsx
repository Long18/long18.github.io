import type { ReactNode } from 'react';

import type { TriggeredPhase } from './triggered-visibility';

export type StageCardShellProps = {
  phase: TriggeredPhase;
  reducedMotion: boolean;
  anchorClass: string;
  children: ReactNode;
};

export function StageCardShell({
  phase,
  reducedMotion,
  anchorClass,
  children,
}: StageCardShellProps) {
  const visible = phase === 'in';
  return (
    <div
      className={`stage-card pointer-events-auto ${anchorClass}`}
      data-visible={visible ? 'true' : 'false'}
      data-reduced={reducedMotion ? 'true' : 'false'}
    >
      {children}
    </div>
  );
}

export type StageProfileCardProps = {
  label: string;
  statement: string;
} & Pick<StageCardShellProps, 'phase' | 'reducedMotion' | 'anchorClass'>;

export function StageProfileCard({
  label,
  statement,
  phase,
  reducedMotion,
  anchorClass,
}: StageProfileCardProps) {
  return (
    <StageCardShell
      phase={phase}
      reducedMotion={reducedMotion}
      anchorClass={anchorClass}
    >
      <p className="stage-card__eyebrow">{label}</p>
      <p className="stage-card__body">{statement}</p>
    </StageCardShell>
  );
}

export type ShippedCardProps = {
  title: string;
  summary: string;
  eyebrow: string;
} & Pick<StageCardShellProps, 'phase' | 'reducedMotion' | 'anchorClass'>;

export function ShippedProjectCard({
  title,
  summary,
  eyebrow,
  phase,
  reducedMotion,
  anchorClass,
}: ShippedCardProps) {
  return (
    <StageCardShell
      phase={phase}
      reducedMotion={reducedMotion}
      anchorClass={anchorClass}
    >
      <p className="stage-card__eyebrow">{eyebrow}</p>
      <h2 className="stage-card__title">{title}</h2>
      <p className="stage-card__body">{summary}</p>
    </StageCardShell>
  );
}

export type StackCardProps = {
  eyebrow: string;
  title: string;
  text: string;
  chips: string[];
  activeChipCount: number;
} & Pick<StageCardShellProps, 'phase' | 'reducedMotion' | 'anchorClass'>;

export function StackSkillCard({
  eyebrow,
  title,
  text,
  chips,
  activeChipCount,
  phase,
  reducedMotion,
  anchorClass,
}: StackCardProps) {
  return (
    <StageCardShell
      phase={phase}
      reducedMotion={reducedMotion}
      anchorClass={anchorClass}
    >
      <p className="stage-card__eyebrow">{eyebrow}</p>
      <h2 className="stage-card__title">{title}</h2>
      <p className="stage-card__body">{text}</p>
      <ul className="stage-card__chips" aria-label={title}>
        {chips.map((chip, i) => (
          <li
            key={chip}
            className="stage-card__chip"
            data-active={i < activeChipCount ? 'true' : 'false'}
          >
            {chip}
          </li>
        ))}
      </ul>
    </StageCardShell>
  );
}

export type TimelineListProps = {
  entries: { id: string; label: string }[];
  activeIndex: number;
} & Pick<StageCardShellProps, 'phase' | 'reducedMotion' | 'anchorClass'>;

export function TimelineEntryList({
  entries,
  activeIndex,
  phase,
  reducedMotion,
  anchorClass,
}: TimelineListProps) {
  return (
    <StageCardShell
      phase={phase}
      reducedMotion={reducedMotion}
      anchorClass={anchorClass}
    >
      <ul className="stage-card__timeline" data-steps={entries.length}>
        {entries.map((entry, i) => (
          <li
            key={entry.id}
            className="stage-card__timeline-item"
            data-current={i === activeIndex ? 'true' : 'false'}
          >
            {entry.label}
          </li>
        ))}
      </ul>
    </StageCardShell>
  );
}

export type ExploreIntroProps = {
  hint: string;
  archive: string;
  contact: string;
} & Pick<StageCardShellProps, 'phase' | 'reducedMotion' | 'anchorClass'>;

export function ExploreIntroCard({
  hint,
  archive,
  contact,
  phase,
  reducedMotion,
  anchorClass,
}: ExploreIntroProps) {
  return (
    <StageCardShell
      phase={phase}
      reducedMotion={reducedMotion}
      anchorClass={anchorClass}
    >
      <p className="stage-card__body">{hint}</p>
      <p className="stage-card__meta">{archive}</p>
      <p className="stage-card__meta">{contact}</p>
    </StageCardShell>
  );
}