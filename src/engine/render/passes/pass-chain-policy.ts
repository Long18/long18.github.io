import type { QualityTier } from '../../core/quality/quality-manager';
import type { EngineSnapshot } from '../../core/engine/snapshot';

export const PASS_CHAIN_BASE = [
  'render',
  'dof',
  'frost',
  'front',
  'bloom',
  'toneMap',
  'grade',
  'cover',
] as const;

export type PassChainSlot = (typeof PASS_CHAIN_BASE)[number];

export function dofEnabledForTier(tier: QualityTier): boolean {
  return tier !== 'low';
}

export function frostRequested(snapshot: EngineSnapshot): boolean {
  if (snapshot.phase === 'loading') return true;
  return snapshot.phase === 'gate' && (snapshot.gate?.shown ?? false);
}

export function frontSceneActive(childCount: number): boolean {
  return childCount > 0;
}

export function passOrderForTier(
  tier: QualityTier,
  opts: { frost: boolean; front: boolean },
): PassChainSlot[] {
  const order: PassChainSlot[] = ['render'];
  if (dofEnabledForTier(tier)) order.push('dof');
  if (opts.frost) order.push('frost');
  if (opts.front) order.push('front');
  order.push('bloom', 'toneMap', 'grade', 'cover');
  return order;
}

/** Legacy flat names used by handover tests (toneMap is the Output pass). */
export const PASS_CHAIN_ORDER = [
  'render',
  'dof',
  'frost',
  'front',
  'bloom',
  'toneMap',
  'grade',
  'cover',
] as const;