import { beatWindow } from '../beat-window';
import type { StageContext } from '../stage-context';
import type { StackConfig } from './stack-config';
import type { buildCodeSheetsSubject } from './subjects/code-sheets-subject';
import type { buildCoinRingSubject } from './subjects/coin-ring-subject';
import type { buildEmbersSubject } from './subjects/embers-subject';
import type { buildTunnelBackdropSubject } from './subjects/tunnel-backdrop-subject';
import type { buildTunnelRingsSubject } from './subjects/tunnel-rings-subject';
import type { Group } from 'three';
import type { buildWorkshopSubject } from './subjects/workshop-subject';

/** Port `stack.js` aspect blend for moving the workshop right on wide layouts. */
function stackWideShift(aspect: number): number {
  return Math.min(Math.max((aspect - 1) / 0.4, 0), 1);
}

/** Port `stack.js` `group.position.x = 0.32 * wide` inside DOM slot framing. */
export function stackContentShiftX(aspect: number): number {
  return 0.32 * stackWideShift(aspect);
}

export type StackScrubSubjects = {
  ctx: StageContext;
  config: StackConfig;
  progress: number;
  time: number;
  travel: number;
  scrollSpeed: number;
  holdAmount: number;
  content: Group | null;
  backdrop: ReturnType<typeof buildTunnelBackdropSubject> | null;
  workshop: ReturnType<typeof buildWorkshopSubject> | null;
  coins: ReturnType<typeof buildCoinRingSubject> | null;
  rings: ReturnType<typeof buildTunnelRingsSubject> | null;
  sheets: ReturnType<typeof buildCodeSheetsSubject> | null;
  embers: ReturnType<typeof buildEmbersSubject> | null;
};

export function applyStackScrub(subjects: StackScrubSubjects): void {
  const { ctx, config, progress, time, travel, scrollSpeed, holdAmount } = subjects;
  if (!subjects.workshop || !subjects.coins) return;
  const tuck = beatWindow(progress, config.beats.orbitTuck.from, config.beats.orbitTuck.to);
  const aspect = ctx.camera.aspect > 0 ? ctx.camera.aspect : 1;
  const orbitTurn = progress * Math.PI * 2 + (ctx.reducedMotion ? 0 : time * 0.25);
  const emberEntry = beatWindow(progress, 0, 0.08);
  const emberFade = beatWindow(progress, config.beats.embersFade.from, config.beats.embersFade.to);

  subjects.backdrop?.pose({
    progress,
    dim: config.beats.backdropDim,
    hold: holdAmount,
    flight: 0,
  });
  subjects.workshop.pose();
  if (subjects.content) subjects.content.position.set(stackContentShiftX(aspect), 0, 0);
  subjects.coins.pose({
    progress,
    coinWindow: config.beats.coins,
    orbitTurn,
    tuck,
    unit: 1,
    time,
  });
  subjects.rings?.pose({
    progress,
    travel,
    time,
    hold: holdAmount,
    flight: 0,
    backdropDim: config.beats.backdropDim,
  });
  subjects.sheets?.pose({ progress, travel, time });
  subjects.embers?.pose({
    entry: emberEntry,
    fade: emberFade,
    driftPhase: ctx.reducedMotion ? 0 : time + scrollSpeed * 0.25,
    scrollSpeed,
  });
}