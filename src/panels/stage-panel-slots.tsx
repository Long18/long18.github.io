import type { ReactNode } from 'react';

import { StackCardChips } from '../engine/stages/stack/stack-card-chips';
import { anchorClass } from './panel-anchors';
import {
  ExploreIntroCard,
  ShippedProjectCard,
  StageCardShell,
  StageProfileCard,
  TimelineEntryList,
} from './stage-card';
import { StageHeadline } from './stage-headline';
import type { PanelAnchor } from './stage-text-beats';
import { useTriggered } from './use-triggered';

function Anchored({ anchor, children }: { anchor: PanelAnchor; children: ReactNode }) {
  return (
    <div className={anchorClass(anchor)} data-frame-block>
      {children}
    </div>
  );
}

export function HeadlinePair({
  start,
  end,
  localProgress,
  reducedMotion,
  headline,
  subtitle,
  anchor,
}: {
  start: number;
  end: number;
  localProgress: number;
  reducedMotion: boolean;
  headline: string;
  subtitle: string;
  anchor: PanelAnchor;
}) {
  const phase = useTriggered(localProgress, start, end);
  return (
    <div className={anchorClass(anchor)} data-frame-headline data-active="true">
      <StageHeadline
        headline={headline}
        subtitle={subtitle}
        phase={phase}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

export function ProfileCardSlot({
  beat,
  localProgress,
  reducedMotion,
  label,
  statement,
}: {
  beat: { start: number; end: number; anchor: PanelAnchor };
  localProgress: number;
  reducedMotion: boolean;
  label: string;
  statement: string;
}) {
  const phase = useTriggered(localProgress, beat.start, beat.end);
  return (
    <Anchored anchor={beat.anchor}>
      <StageProfileCard
        phase={phase}
        reducedMotion={reducedMotion}
        anchorClass=""
        label={label}
        statement={statement}
      />
    </Anchored>
  );
}

export function ShippedCardSlot({
  beat,
  localProgress,
  reducedMotion,
  title,
  summary,
  eyebrow,
}: {
  beat: { start: number; end: number; anchor: PanelAnchor; slot?: number };
  localProgress: number;
  reducedMotion: boolean;
  title: string;
  summary: string;
  eyebrow: string;
}) {
  const phase = useTriggered(localProgress, beat.start, beat.end);
  if (phase === 'out') return null;
  return (
    <Anchored anchor={beat.anchor}>
      <ShippedProjectCard
        phase={phase}
        reducedMotion={reducedMotion}
        anchorClass=""
        title={title}
        summary={summary}
        eyebrow={eyebrow}
      />
    </Anchored>
  );
}

export function StackCardSlot({
  beat,
  localProgress,
  reducedMotion,
  eyebrow,
  title,
  text,
  chips,
  activeChipCount,
}: {
  beat: { start: number; end: number; anchor: PanelAnchor };
  localProgress: number;
  reducedMotion: boolean;
  eyebrow: string;
  title: string;
  text: string;
  chips: string[];
  activeChipCount: number;
}) {
  const phase = useTriggered(localProgress, beat.start, beat.end);
  return (
    <Anchored anchor={beat.anchor}>
      <StageCardShell phase={phase} reducedMotion={reducedMotion} anchorClass="">
        <p className="stage-card__eyebrow">{eyebrow}</p>
        <h2 className="stage-card__title">{title}</h2>
        <p className="stage-card__body">{text}</p>
        <StackCardChips title={title} chips={chips} activeChipCount={activeChipCount} />
      </StageCardShell>
    </Anchored>
  );
}

export function TimelineCardSlot({
  beat,
  localProgress,
  reducedMotion,
  entries,
  activeIndex,
}: {
  beat: { start: number; end: number; anchor: PanelAnchor };
  localProgress: number;
  reducedMotion: boolean;
  entries: { id: string; label: string }[];
  activeIndex: number;
}) {
  const phase = useTriggered(localProgress, beat.start, beat.end);
  return (
    <Anchored anchor={beat.anchor}>
      <TimelineEntryList
        phase={phase}
        reducedMotion={reducedMotion}
        anchorClass=""
        entries={entries}
        activeIndex={activeIndex}
      />
    </Anchored>
  );
}

export function ExploreCardSlot({
  beat,
  localProgress,
  reducedMotion,
  hint,
  archive,
  contact,
}: {
  beat: { start: number; end: number; anchor: PanelAnchor };
  localProgress: number;
  reducedMotion: boolean;
  hint: string;
  archive: string;
  contact: string;
}) {
  const phase = useTriggered(localProgress, beat.start, beat.end);
  return (
    <Anchored anchor={beat.anchor}>
      <ExploreIntroCard
        phase={phase}
        reducedMotion={reducedMotion}
        anchorClass=""
        hint={hint}
        archive={archive}
        contact={contact}
      />
    </Anchored>
  );
}