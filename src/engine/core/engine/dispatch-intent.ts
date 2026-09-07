import type { EngineIntent } from './snapshot';

export type IntentHandlers = {
  scrollBy: (delta: number) => void;
  holdStart: () => void;
  holdEnd: () => void;
  next: () => void;
  jumpTo: (stageId: string) => void;
  setSound: (on: boolean) => void;
  pause: () => void;
  resume: () => void;
};

export function dispatchIntent(intent: EngineIntent, on: IntentHandlers): void {
  switch (intent.type) {
    case 'scrollBy':
      return on.scrollBy(intent.delta);
    case 'jumpTo':
      return on.jumpTo(intent.stageId);
    case 'setSound':
      return on.setSound(intent.on);
    case 'holdStart':
    case 'holdEnd':
    case 'next':
    case 'pause':
    case 'resume':
      return on[intent.type]();
    default: {
      const exhaustive: never = intent;
      return exhaustive;
    }
  }
}
