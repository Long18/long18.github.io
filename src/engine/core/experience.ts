import { createCircleStroke, type CircleStroke } from './gates/circle-stroke';
import { locate, SEGMENTS, stageStart, timelineLength } from './segments';
import { Scroll } from './scroll';
import type { ExperienceSnapshot, GateSnapshot, Intent, Phase, QualityTier } from './snapshot';

const LOAD_MS = 1200;
const HOLD_MS = 1500;
const HOLD_RETURN_MS = 400;
const FIRST_IDLE_MS = 1500;
const IDLE_MS = 3000;
const SHOW_GATE = 0.95;
const HIDE_GATE = 0.9;

/** Empty timeline: scroll, gates, and the snapshot. No stage objects. */
export class Experience {
  private readonly scroll: Scroll;
  private soundOn = true;
  private paused = false;
  private holding = false;
  private holdProgress = 0;
  private gateShown = false;
  private stillMs = 0;
  private scrolled = false;
  private phase: Phase = 'loading';
  private loadProgress = 0;
  private sceneReady: boolean;
  private readonly stroke: CircleStroke = createCircleStroke();
  private readonly tier: QualityTier;

  constructor(tier: QualityTier = 'high', holdUntilScene = false) {
    this.scroll = new Scroll(timelineLength(), 0);
    this.tier = tier;
    this.sceneReady = !holdUntilScene;
  }

  apply(intent: Intent): void {
    switch (intent.type) {
      case 'scrollBy':
        this.scroll.scrollBy(intent.delta);
        break;
      case 'jumpTo':
        this.scroll.jumpTo(stageStart(intent.stageId));
        break;
      case 'next': {
        const { index } = locate(this.scroll.position);
        const following = SEGMENTS[index + 1];
        if (following) this.scroll.jumpTo(stageStart(following.id));
        break;
      }
      case 'setSound':
        this.soundOn = intent.on;
        break;
      case 'holdStart':
        this.holding = true;
        break;
      case 'holdEnd':
        this.holding = false;
        break;
      case 'pause':
        this.paused = true;
        break;
      case 'resume':
        this.paused = false;
        break;
      case 'sceneReady':
        this.sceneReady = true;
        break;
      case 'strokeSample':
        this.sampleStroke(intent.x, intent.y, intent.t);
        break;
      case 'strokeEnd':
        this.finishStroke();
        break;
      default: {
        const never: never = intent;
        throw new Error(`Unknown intent: ${String(never)}`);
      }
    }
  }

  step(dtMs: number): boolean {
    if (this.paused) return false;
    if (this.phase === 'loading') {
      if (!this.sceneReady) return false;
      this.loadProgress = Math.min(1, this.loadProgress + dtMs / LOAD_MS);
      if (this.loadProgress >= 1) this.phase = 'gate';
      return true;
    }
    if (this.phase === 'gate') {
      const before = this.holdProgress;
      this.holdProgress = this.openingHold(dtMs);
      if (this.holdProgress >= 1) {
        this.phase = 'running';
        this.holdProgress = 0;
        this.holding = false;
        this.stillMs = 0;
      }
      return before !== this.holdProgress || this.phase === 'running';
    }
    const hintBefore = this.hintKind();
    const gateBefore = this.gateShown;
    const holdBefore = this.holdProgress;
    const moved = this.scroll.step(dtMs);
    if (moved) {
      this.stillMs = 0;
      this.scrolled = true;
    } else {
      this.stillMs += dtMs;
    }
    this.gateShown = this.nextGateShown();
    this.holdProgress = this.nextHold(dtMs);
    return (
      moved ||
      hintBefore !== this.hintKind() ||
      gateBefore !== this.gateShown ||
      holdBefore !== this.holdProgress
    );
  }

  snapshot(): ExperienceSnapshot {
    const { segment, index, localProgress } = locate(this.scroll.position);
    const total = timelineLength();
    return {
      phase: this.phase,
      loadProgress: this.loadProgress,
      stageId: segment.id,
      stageIndex: index,
      totalProgress: total === 0 ? 0 : this.scroll.position / total,
      localProgress,
      gate: this.gateSnapshot(segment.cover),
      handover: null,
      hint: this.hintKind(),
      tier: this.tier,
      soundOn: this.soundOn,
      sceneTone: segment.sceneTone,
    };
  }

  private sampleStroke(x: number, y: number, t: number): void {
    if (this.phase !== 'gate') return;
    this.stroke.sample(x, y, t);
    if (this.stroke.matches()) this.passGate();
  }

  private finishStroke(): void {
    if (this.phase === 'gate' && this.stroke.matches()) this.passGate();
    else this.stroke.reset();
  }

  private passGate(): void {
    this.phase = 'running';
    this.holdProgress = 0;
    this.holding = false;
    this.stillMs = 0;
    this.stroke.reset();
  }

  private openingHold(dtMs: number): number {
    if (this.holding) return Math.min(1, this.holdProgress + dtMs / HOLD_MS);
    if (this.holdProgress <= 0) return 0;
    return Math.max(0, this.holdProgress - dtMs / HOLD_RETURN_MS);
  }

  private hintKind(): 'scroll' | 'hold' | null {
    if (this.phase !== 'running' || this.gateShown) return null;
    const wait = this.scrolled ? IDLE_MS : FIRST_IDLE_MS;
    if (this.stillMs < wait) return null;
    return 'scroll';
  }

  private nextGateShown(): boolean {
    const { segment, localProgress } = locate(this.scroll.position);
    if (segment.end !== 'hold') return false;
    if (this.gateShown) return localProgress >= HIDE_GATE;
    return localProgress >= SHOW_GATE;
  }

  private nextHold(dtMs: number): number {
    if (!this.gateShown) return 0;
    if (this.holding) return Math.min(1, this.holdProgress + dtMs / HOLD_MS);
    if (this.holdProgress <= 0 || this.holdProgress >= 1) return this.holdProgress;
    return Math.max(0, this.holdProgress - dtMs / HOLD_RETURN_MS);
  }

  private gateSnapshot(cover: string | null): GateSnapshot | null {
    if (this.phase === 'gate') {
      return { shown: true, holdProgress: this.holdProgress, holding: this.holding, cover: 'paper' };
    }
    if (!this.gateShown) return null;
    return {
      shown: true,
      holdProgress: this.holdProgress,
      holding: this.holding,
      cover,
    };
  }
}
