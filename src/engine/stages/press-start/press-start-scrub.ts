import { beatWindow } from '../beat-window';
import type { PressStartConfig } from './press-start-config';
import type { BackdropSubject } from './subjects/backdrop-subject';
import type { FrostParticlesSubject } from './subjects/frost-particles-subject';
import type { HandSubject } from './subjects/hand-subject';

export function completeFractions(cfg: PressStartConfig): {
  hand: number;
  frost: number;
  paper: number;
} {
  const d = cfg.complete.durationS;
  return {
    hand: cfg.complete.handDropS / d,
    frost: cfg.complete.frostMeltS / d,
    paper: cfg.complete.paperFillS / d,
  };
}

export type ScrubFollow = { x: number; y: number; z: number } | undefined;

export function applyPressStartScrub(
  t: number,
  cfg: PressStartConfig,
  hand: HandSubject,
  backdrop: BackdropSubject,
  particles: FrostParticlesSubject,
  idleSway = 0,
  pokeGlow = 0,
  follow?: ScrubFollow,
  visibleHeight = 4,
  riseBoost = 0,
): void {
  const { beats } = cfg;
  const ready = beatWindow(t, beats.ready.from, beats.ready.to);
  const draw = beatWindow(t, beats.drawing.from, beats.drawing.to);
  const loading = t < beats.loading.to ? 1 : 0;
  const completeU = beatWindow(t, beats.complete.from, beats.complete.to);
  const frac = completeFractions(cfg);

  const riseFromScrub = t >= beats.ready.from ? Math.min(ready, 1) : 0;
  const rise = Math.max(riseFromScrub, riseBoost);
  const drop = beatWindow(completeU, 0, frac.hand);
  const glow = Math.min(1, draw + pokeGlow);
  const sceneReveal =
    loading < 1 ? beatWindow(t, beats.ready.from, beats.drawing.from) : 1;
  const paperFill = beatWindow(completeU, 0, frac.paper);
  const particleVisible =
    t >= beats.ready.from ? 1 - beatWindow(completeU, 0, frac.frost) : 0;
  const melt = beatWindow(completeU, 0, frac.frost);

  hand.pose({
    rise,
    drop,
    glow,
    idleSway,
    follow,
    visibleHeight,
    dropViewportShare: cfg.hand.dropViewportShare,
    wristToTipLength: hand.wristToTipLength,
  });
  backdrop.pose({ sceneReveal, paperFill });
  particles.pose({ visible: particleVisible, melt });
}