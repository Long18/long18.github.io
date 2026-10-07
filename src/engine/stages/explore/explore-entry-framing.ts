import { EXPLORE_MAP } from './explore-map-constants';
import { entryFramingT } from './explore-map-motion';

const FROM_STAGE_4 = 1.04 * 2.2;

/** Port map.js view(): extra zoom easing out of Stage 4's last frame over 2.4 s. */
export function stage4HandoffFramingMul(
  mapAspect: number,
  viewportAspect: number,
  zoomHalf: number,
  entryElapsedS: number,
  reducedMotion: boolean,
): number {
  const framingExtra = entryFramingT(entryElapsedS, reducedMotion);
  const shown = Math.min(
    1,
    EXPLORE_MAP.mapHeight / 2 /
      (FROM_STAGE_4 * Math.max(viewportAspect / mapAspect, 1)) /
      Math.max(zoomHalf, 0.01),
  );
  return reducedMotion ? 1 : shown + (1 - shown) * framingExtra;
}

/** Port `map.js` `view`: distance that makes `zoomHalf * framing` fill the vertical fov. */
export function exploreCameraDistance(zoomHalf: number, framing: number, fovDeg: number): number {
  const tan = Math.tan((fovDeg * Math.PI) / 360);
  return (zoomHalf * framing) / Math.max(tan, 1e-4);
}