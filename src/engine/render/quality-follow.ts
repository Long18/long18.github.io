import type { EngineSnapshot } from '../core/engine/snapshot';
import type { QualityTier } from '../core/quality/quality-manager';
import type { RendererHost } from './renderer-host';

export type QualityFollow = {
  follow: (host: RendererHost, snapshot: EngineSnapshot) => void;
  lastTier: () => QualityTier | null;
};

export function createQualityFollow(): QualityFollow {
  let tier: QualityTier | null = null;

  return {
    lastTier: () => tier,
    follow(host, snapshot) {
      if (tier === snapshot.tier) return;
      tier = snapshot.tier;
      host.setTier(snapshot.tier);
    },
  };
}