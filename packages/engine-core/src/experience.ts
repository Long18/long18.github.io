import { createHold, type HoldTimeline } from '@long18/engine-core/gates/hold';
import { applyExperienceIntent } from '@long18/engine-core/experience-apply';
import { buildExperienceSnapshot } from '@long18/engine-core/build-experience-snapshot';
import { stepExperience } from '@long18/engine-core/experience-step';
import { createCircleStroke, type CircleStroke } from '@long18/engine-core/gates/circle-stroke';
import { BOOT_STAGE_HOST } from '@long18/engine-core/loading/boot-unit-ids';
import { createExperienceBootLoading } from '@long18/engine-core/loading/experience-boot-loading';
import {
  ensureStageEndHold,
  onExperienceStageChanged,
  endGateStroke,
  passOpeningGate,
  sampleGateStroke,
  tickBootDisplay,
  syncExperienceScrollClamp,
} from '@long18/engine-core/experience-internals';
import { experienceResizeScroll } from '@long18/engine-core/experience-resize';
import { locate, timelineLength } from '@long18/engine-core/segments';
import { createStageEnterHold } from '@long18/engine-core/stage-enter-hold';
import { Scroll } from '@long18/engine-core/scroll';
import { snapshotHold } from '@long18/engine-core/snapshot-hold';
import type { ExperienceSnapshot, Intent, Phase, QualityTier } from '@long18/engine-core';

const OPENING_HOLD_MS = 1500;

export type ExperienceOptions = {
  fastVisit?: boolean;
  narrow?: boolean;
  viewportHeight?: number;
};

/** Empty timeline: scroll, gates, and the snapshot. No stage objects. */
export class Experience {
  private readonly scroll: Scroll;
  private readonly boot: ReturnType<typeof createExperienceBootLoading>;
  private readonly enterHold = createStageEnterHold();
  private readonly openingHold: HoldTimeline;
  private stageHold: HoldTimeline | null = null;
  private narrow: boolean;
  private viewportHeightPx: number;
  private activeIndex = 0;
  private soundOn = true;
  private audioOff = false;
  private strokeAccepted = false;
  private paused = false;
  private openingHolding = false;
  private stageHolding = false;
  private gateShown = false;
  private stillMs = 0;
  private scrolled = false;
  private phase: Phase = 'loading';
  private readonly stroke: CircleStroke = createCircleStroke({
    onAccept: () => {
      this.strokeAccepted = true;
    },
  });
  private readonly tier: QualityTier;

  constructor(tier: QualityTier = 'high', options: ExperienceOptions | boolean = {}) {
    const resolved: ExperienceOptions = typeof options === 'boolean' ? {} : options;
    this.narrow = resolved.narrow ?? false;
    this.viewportHeightPx = resolved.viewportHeight ?? 1080;
    this.tier = tier;
    this.scroll = new Scroll(timelineLength(this.narrow), 0);
    this.scroll.setViewportHeight(this.viewportHeightPx);
    this.boot = createExperienceBootLoading(resolved.fastVisit ?? false);
    this.openingHold = createHold({ duration: OPENING_HOLD_MS / 1000 });
    this.activeIndex = locate(0, this.narrow).index;
    this.enterHold.enter(this.activeIndex);
  }

  resize(opts: { narrow?: boolean; viewportHeight?: number }): boolean {
    const vh = opts.viewportHeight;
    const heightChanged = vh !== undefined && vh > 0 && vh !== this.viewportHeightPx;
    if (heightChanged) {
      this.viewportHeightPx = vh;
      this.scroll.setViewportHeight(vh);
    }
    const nextNarrow = opts.narrow ?? this.narrow;
    const narrowChanged = experienceResizeScroll({ scroll: this.scroll, narrow: this.narrow, nextNarrow });
    this.narrow = nextNarrow;
    return heightChanged || narrowChanged;
  }

  apply(intent: Intent): void {
    applyExperienceIntent(
      {
        phase: this.phase,
        narrow: this.narrow,
        gateShown: this.gateShown,
        scroll: this.scroll,
        openingHold: this.openingHold,
        stageHold: this.stageHold,
        setOpeningHolding: (on) => { this.openingHolding = on; },
        setStageHolding: (on) => { this.stageHolding = on; },
        ensureStageHold: () => this.ensureStageHold(),
        scrollInputOpen: () => this.phase === 'running' && !this.stageHolding && this.locate().segment.end !== 'explore',
        syncScrollClamp: () => this.syncScrollClamp(),
        onStageMaybeChanged: () => this.onStageMaybeChanged(),
        setSound: (on) => { this.soundOn = on; },
        setAudioOff: (on) => { this.audioOff = on; },
        setPaused: (on) => { this.paused = on; },
        sceneReady: () => this.boot.done(BOOT_STAGE_HOST),
        loadAdd: (id, weight, group) => this.boot.register(id, { weight, group }),
        loadDone: (id) => this.boot.done(id),
        strokeSample: (x, y, t) => {
          if (sampleGateStroke(this.stroke, this.phase, x, y, t)) this.passGate();
        },
        strokeEnd: () => {
          if (endGateStroke(this.stroke, this.phase)) this.passGate();
        },
      },
      intent,
    );
  }

  step(dtMs: number): boolean {
    return stepExperience(
      {
        phase: this.phase,
        paused: this.paused,
        narrow: this.narrow,
        scroll: this.scroll,
        enterHold: this.enterHold,
        openingHold: this.openingHold,
        activeIndex: this.activeIndex,
        gateShown: this.gateShown,
        stillMs: this.stillMs,
        scrolled: this.scrolled,
        stageHold: this.stageHold,
        locateIndex: () => this.locate().index,
        locateLocal: () => this.locate().localProgress,
        locateExplore: () => this.locate().segment.end === 'explore',
        locateStageId: () => this.locate().segment.id,
        setPhase: (phase) => { this.phase = phase; },
        setStillMs: (ms) => { this.stillMs = ms; },
        setScrolled: (on) => { this.scrolled = on; },
        setActiveIndex: (index) => { this.activeIndex = index; },
        setGateShown: (on) => { this.gateShown = on; },
        setStageHold: (hold) => { this.stageHold = hold; },
        setStageHolding: (on) => { this.stageHolding = on; },
        passGate: () => this.passGate(),
        bootTick: (dtSec, stageId) => tickBootDisplay(this.boot.display, dtSec, stageId),
      },
      dtMs,
    );
  }

  snapshot(): ExperienceSnapshot {
    const { segment, index, localProgress } = this.locate();
    const { holdProgress, holding } = snapshotHold({
      phase: this.phase,
      gateShown: this.gateShown,
      openingHold: this.openingHold,
      stageHold: this.stageHold,
      openingHolding: this.openingHolding,
      stageHolding: this.stageHolding,
    });
    const strokeAccepted = this.strokeAccepted;
    this.strokeAccepted = false;
    return buildExperienceSnapshot({
      phase: this.phase,
      narrow: this.narrow,
      position: this.scroll.position,
      loadProgress: this.boot.display.loadProgress() / 100,
      stageId: segment.id,
      stageIndex: index,
      localProgress,
      sceneTone: segment.sceneTone,
      gateShown: this.gateShown,
      holdProgress,
      holding,
      cover: segment.cover,
      strokeAccepted,
      stillMs: this.stillMs,
      scrolled: this.scrolled,
      tier: this.tier,
      soundOn: this.soundOn,
      audioOff: this.audioOff,
      scrollVelocity: this.scroll.velocity,
    });
  }

  private locate() {
    return locate(this.scroll.position, this.narrow);
  }

  private syncScrollClamp(): void {
    const { index, segment } = this.locate();
    syncExperienceScrollClamp(this.scroll, this.narrow, index, segment.end === 'explore');
  }

  private onStageMaybeChanged(): void {
    const { index } = this.locate();
    const next = onExperienceStageChanged(index, this.activeIndex, this.enterHold, this.stageHold);
    if (next) ({ activeIndex: this.activeIndex, stageHold: this.stageHold, gateShown: this.gateShown } = next);
  }

  private ensureStageHold(): HoldTimeline | null {
    this.stageHold = ensureStageEndHold(this.locate().segment, this.stageHold);
    return this.stageHold;
  }

  private passGate(): void {
    ({ phase: this.phase, openingHolding: this.openingHolding, stillMs: this.stillMs, strokeAccepted: this.strokeAccepted } =
      passOpeningGate(this.stroke, this.openingHold));
  }
}