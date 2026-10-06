import { locate, SEGMENTS, stageStart, timelineLength } from './segments';
import { Scroll } from './scroll';
import type { ExperienceSnapshot, GateSnapshot, Intent } from './snapshot';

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
  private loadProgress = 1;

  constructor() {
    this.scroll = new Scroll(timelineLength(), 0);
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
      default: {
        const never: never = intent;
        throw new Error(`Unknown intent: ${String(never)}`);
      }
    }
  }

  step(dtMs: number): boolean {
    if (this.paused) return false;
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
      phase: 'running',
      loadProgress: this.loadProgress,
      stageId: segment.id,
      stageIndex: index,
      totalProgress: total === 0 ? 0 : this.scroll.position / total,
      localProgress,
      gate: this.gateSnapshot(segment.cover),
      handover: null,
      hint: this.hintKind(),
      tier: 'high',
      soundOn: this.soundOn,
      sceneTone: segment.sceneTone,
    };
  }

  private hintKind(): 'scroll' | 'hold' | null {
    if (this.gateShown) return null;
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
    if (!this.gateShown) return null;
    return {
      shown: true,
      holdProgress: this.holdProgress,
      holding: this.holding,
      cover,
    };
  }
}
