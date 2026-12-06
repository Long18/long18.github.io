import type { EngineIntent } from '@long18/engine-core/engine/snapshot';

export type IntentHandlers = {
  scrollBy: (delta: number) => void;
  holdStart: () => void;
  holdEnd: () => void;
  strokeSample: (x: number, y: number, t: number) => void;
  strokeEnd: () => void;
  next: () => void;
  jumpTo: (stageId: string) => void;
  setSound: (on: boolean) => void;
  setAudioOff: (on: boolean) => void;
  pause: () => void;
  resume: () => void;
  scrollToLocal: (stageId: string, t: number) => void;
};

export function dispatchIntent(intent: EngineIntent, on: IntentHandlers): void {
  switch (intent.type) {
    case 'scrollBy':
      return on.scrollBy(intent.delta);
    case 'jumpTo':
      return on.jumpTo(intent.stageId);
    case 'setSound':
      return on.setSound(intent.on);
    case 'setAudioOff':
      return on.setAudioOff(intent.on);
    case 'holdStart':
    case 'holdEnd':
      return on[intent.type]();
    case 'strokeSample':
      return on.strokeSample(intent.x, intent.y, intent.t);
    case 'strokeEnd':
      return on.strokeEnd();
    case 'next':
    case 'pause':
    case 'resume':
      return on[intent.type]();
    case 'scrollToLocal':
      return on.scrollToLocal(intent.stageId, intent.t);
    default: {
      const exhaustive: never = intent;
      return exhaustive;
    }
  }
}
