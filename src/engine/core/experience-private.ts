import { createHold, type HoldTimeline } from './gates/hold';
import { ensureStageEndHold, onExperienceStageChanged, endGateStroke, passOpeningGate, passGateByHold, sampleGateStroke, syncExperienceScrollClamp, tickBootDisplay } from './experience-internals-helpers';
import { experienceResizeScroll } from './experience-resize';
import { locate, timelineLength } from './segments';
import { createStageEnterHold } from './stage-enter-hold';
import { createCircleStroke, type CircleStroke } from './gates/circle-stroke';
import { createScroll, type Scroll } from './scroll/index';
import { snapshotHold } from './snapshot-hold';
import { createExperienceBootLoading, type ExperienceBootLoading } from './loading/experience-boot-loading';
import { applyExperienceIntent } from './experience-apply';
import { stepExperience } from './experience-step';
import { buildExperienceSnapshot } from './build-experience-snapshot';
import { BOOT_STAGE_HOST } from './loading/boot-unit-ids';
import type { ExperienceSnapshot, Intent, Phase, QualityTier, LoadGroup } from './snapshot';

const OPENING_HOLD_MS = 1500;

export type ExperienceOptions = {
  fastVisit?: boolean;
  narrow?: boolean;
  viewportHeight?: number;
};

export class Experience {
  private readonly scroll: Scroll;
  private readonly boot: ExperienceBootLoading;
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
  private readonly stroke: CircleStroke;
  private readonly tier: QualityTier;

  constructor(tier: QualityTier = 'high', options: ExperienceOptions | boolean = {}) {
    const resolved: ExperienceOptions = typeof options === 'boolean' ? {} : options;
    this.narrow = resolved.narrow ?? false;
    this.viewportHeightPx = resolved.viewportHeight ?? 1080;
    this.tier = tier;
    this.scroll = createScroll();
    this.scroll.setLength(timelineLength(this.narrow));
    this.scroll.setViewportHeight(this.viewportHeightPx);
    this.boot = createExperienceBootLoading(resolved.fastVisit ?? false);
    this.openingHold = createHold({ duration: OPENING_HOLD_MS / 1000 });
    this.activeIndex = locate(0, this.narrow).index;
    this.enterHold.enter(this.activeIndex);
    this.stroke = createCircleStroke({
      onAccept: () => {
        this.strokeAccepted = true;
      },
    });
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
        setOpeningHolding: (on: boolean) => { this.openingHolding = on; },
        setStageHolding: (on: boolean) => { this.stageHolding = on; },
        ensureStageHold: () => this.ensureStageHold(),
        scrollInputOpen: () => this.phase === 'running' && !this.stageHolding && this.locate().segment.end !== 'explore',
        syncScrollClamp: () => this.syncScrollClamp(),
        onStageMaybeChanged: () => this.onStageMaybeChanged(),
        setSound: (on: boolean) => { this.soundOn = on; },
        setAudioOff: (on: boolean) => { this.audioOff = on; },
        setPaused: (on: boolean) => { this.paused = on; },
        sceneReady: () => this.boot.done(BOOT_STAGE_HOST),
        loadAdd: (id: string, weight?: number, group?: LoadGroup) => this.boot.register(id, { weight, group }),
        loadDone: (id: string) => this.boot.done(id),
        strokeSample: (x: number, y: number, t: number) => {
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
        setPhase: (phase: Phase) => { this.phase = phase; },
        setStillMs: (ms: number) => { this.stillMs = ms; },
        setScrolled: (on: boolean) => { this.scrolled = on; },
        setActiveIndex: (index: number) => { this.activeIndex = index; },
        setGateShown: (on: boolean) => { this.gateShown = on; },
        setStageHold: (hold: HoldTimeline | null) => { this.stageHold = hold; },
        setStageHolding: (on: boolean) => { this.stageHolding = on; },
        passGate: () => this.passGate(),
        bootTick: (dtSec: number, stageId: string) => tickBootDisplay(this.boot.display, dtSec, stageId),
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
      passGateByHold(this.openingHold));
  }
}