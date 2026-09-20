import type { EngineHandoverSnapshot } from '../../core/engine/snapshot';
import { coverSpec } from '../../core/covers/cover-kind';

/** Camera pull toward the target during the tunnel cover (share 0–1). */
export function tunnelHandoverZoom(handover: EngineHandoverSnapshot | null): number {
  if (!handover || handover.cover !== 'tunnel') return 0;
  const swapAt = coverSpec('tunnel').swapAt;
  const f = swapAt <= 0 ? 1 : Math.min(1, handover.t / swapAt);
  return 0.9 * f * f;
}