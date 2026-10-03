import type { SnapshotLocale } from '../content/snapshot/resolve-i18n';
import { loadPanelSnapshot } from './stage-panel-snapshot';
import { stageCopy } from '../content/stage-copy';
import type { Locale } from '../i18n';
import type { EngineStore } from '../store/engine-store';
import { useSnapshot } from '../store/use-snapshot';
import {
  shippedEyebrow,
  shippedProjects,
  parseStackChips,
  stackActiveChipCount,
  timelineActiveIndex,
  timelineEntries,
} from './stage-panel-copy';
import { ExplorePanel } from './explore/explore-panel';
import {
  HeadlinePair,
  ProfileCardSlot,
  ShippedCardSlot,
  StackCardSlot,
  TimelineCardSlot,
} from './stage-panel-slots';
import { beatsForStage } from './stage-text-beats';
import { SubjectOutlineSlot } from './subject-outline-slot';

export type StagePanelsProps = {
  store: EngineStore;
  locale: Locale;
  reducedMotion?: boolean;
};

export function StagePanels({
  store,
  locale,
  reducedMotion = false,
}: StagePanelsProps) {
  const stageId = useSnapshot(store, (s) => s.stageId);
  const localProgress = useSnapshot(store, (s) => s.localProgress);
  const phase = useSnapshot(store, (s) => s.phase);
  const tone = useSnapshot(store, (s) => s.sceneTone);

  if (phase === 'loading' || phase === 'jumping') {
    return null;
  }

  const snapshotLocale = locale as SnapshotLocale;
  const snapshot = loadPanelSnapshot(snapshotLocale);
  const copy = stageCopy(snapshot, snapshotLocale, stageId);
  const beats = beatsForStage(stageId);
  const headlineBeat = beats.find((b) => b.kind === 'headline');

  if (!headlineBeat) {
    return null;
  }

  const projects = shippedProjects(copy);
  const chips = parseStackChips(copy.chips);
  const stackCount = stackActiveChipCount(localProgress, chips.length);
  const timelineList = timelineEntries(snapshot, stageId);
  const currentTimeline = timelineActiveIndex(localProgress);

  return (
    <div
      className="stage-panels pointer-events-none fixed inset-0"
      data-tone={tone}
      data-stage={stageId}
      data-scene-root
    >
      <SubjectOutlineSlot stageId={stageId} active />
      <HeadlinePair
        start={headlineBeat.start}
        end={headlineBeat.end}
        localProgress={localProgress}
        reducedMotion={reducedMotion}
        headline={copy.headline ?? ''}
        subtitle={copy.subtitle ?? ''}
        anchor={headlineBeat.anchor}
      />

      {beats
        .filter((b) => b.kind === 'profile-card')
        .map((beat) => (
          <ProfileCardSlot
            key={beat.kind}
            beat={beat}
            localProgress={localProgress}
            reducedMotion={reducedMotion}
            label={copy['card-label'] ?? ''}
            statement={copy.statement ?? ''}
          />
        ))}

      {beats
        .filter((b) => b.kind === 'shipped-card')
        .map((beat) => {
          const project = projects[beat.slot ?? 0];
          if (!project) return null;
          return (
            <ShippedCardSlot
              key={`shipped-${beat.slot}`}
              beat={beat}
              localProgress={localProgress}
              reducedMotion={reducedMotion}
              title={project.title}
              summary={project.summary}
              eyebrow={shippedEyebrow(copy, beat.slot ?? 0)}
            />
          );
        })}

      {beats
        .filter((b) => b.kind === 'stack-card')
        .map((beat) => (
          <StackCardSlot
            key={beat.kind}
            beat={beat}
            localProgress={localProgress}
            reducedMotion={reducedMotion}
            eyebrow={copy['card-eyebrow'] ?? ''}
            title={copy['card-title'] ?? ''}
            text={copy['card-text'] ?? ''}
            chips={chips}
            activeChipCount={stackCount}
          />
        ))}

      {beats
        .filter((b) => b.kind === 'timeline-list')
        .map((beat) => (
          <TimelineCardSlot
            key={beat.kind}
            beat={beat}
            localProgress={localProgress}
            reducedMotion={reducedMotion}
            entries={timelineList}
            activeIndex={currentTimeline}
          />
        ))}

      {stageId === 'explore'
        ? beats
            .filter((b) => b.kind === 'explore-intro')
            .map((beat) => (
              <ExplorePanel
                key={beat.kind}
                locale={locale}
                snapshot={snapshot}
                allChipLabel={copy['first-chip'] ?? ''}
                localProgress={localProgress}
                beatStart={beat.start}
                beatEnd={beat.end}
              />
            ))
        : null}
    </div>
  );
}