import type { HoldTimeline } from '@long18/engine-core/gates/hold';
import { locate, SEGMENTS, stageStart } from '@long18/engine-core/segments';
import type { Intent, LoadGroup, Phase } from '@long18/engine-core';
import type { Scroll } from '@long18/engine-core/scroll';

export type ApplyContext = {
  phase: Phase;
  narrow: boolean;
  gateShown: boolean;
  scroll: Scroll;
  openingHold: HoldTimeline;
  stageHold: HoldTimeline | null;
  setOpeningHolding: (on: boolean) => void;
  setStageHolding: (on: boolean) => void;
  ensureStageHold: () => HoldTimeline | null;
  scrollInputOpen: () => boolean;
  syncScrollClamp: () => void;
  onStageMaybeChanged: () => void;
  setSound: (on: boolean) => void;
  setAudioOff: (on: boolean) => void;
  setPaused: (on: boolean) => void;
  sceneReady: () => void;
  loadAdd: (id: string, weight?: number, group?: LoadGroup) => void;
  loadDone: (id: string) => void;
  strokeSample: (x: number, y: number, t: number) => void;
  strokeEnd: () => void;
};

export function applyExperienceIntent(ctx: ApplyContext, intent: Intent): void {
  switch (intent.type) {
    case 'scrollBy':
      if (!ctx.scrollInputOpen()) return;
      ctx.scroll.scrollBy(intent.delta);
      ctx.syncScrollClamp();
      break;
    case 'jumpTo':
      ctx.scroll.jumpTo(stageStart(intent.stageId, ctx.narrow));
      ctx.onStageMaybeChanged();
      break;
    case 'next': {
      const { index } = locate(ctx.scroll.position, ctx.narrow);
      const following = SEGMENTS[index + 1];
      if (following) {
        ctx.scroll.jumpTo(stageStart(following.id, ctx.narrow));
        ctx.onStageMaybeChanged();
      }
      break;
    }
    case 'setSound':
      ctx.setSound(intent.on);
      break;
    case 'setAudioOff':
      ctx.setAudioOff(intent.on);
      break;
    case 'holdStart':
      if (ctx.phase === 'gate') {
        ctx.setOpeningHolding(true);
        ctx.openingHold.press();
      } else if (ctx.gateShown) {
        ctx.setStageHolding(true);
        ctx.ensureStageHold()?.press();
      }
      break;
    case 'holdEnd':
      if (ctx.phase === 'gate') {
        ctx.setOpeningHolding(false);
        ctx.openingHold.release();
      } else {
        ctx.setStageHolding(false);
        ctx.stageHold?.release();
      }
      break;
    case 'pause':
      ctx.setPaused(true);
      break;
    case 'resume':
      ctx.setPaused(false);
      break;
    case 'sceneReady':
      ctx.sceneReady();
      break;
    case 'loadAdd':
      ctx.loadAdd(intent.id, intent.weight, intent.group);
      break;
    case 'loadDone':
      ctx.loadDone(intent.id);
      break;
    case 'strokeSample':
      ctx.strokeSample(intent.x, intent.y, intent.t);
      break;
    case 'strokeEnd':
      ctx.strokeEnd();
      break;
    default: {
      const never: never = intent;
      throw new Error(`Unknown intent: ${String(never)}`);
    }
  }
}