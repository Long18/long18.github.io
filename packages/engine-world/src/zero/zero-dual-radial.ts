import { DataTexture, RGBAFormat, SRGBColorSpace, UnsignedByteType, LinearFilter } from 'three';

import { sceneRgb } from '../../../styles/scene-rgb';

/* Zero's `dualRadial` background (`hg` of the original page): a sky base with a pale glow from the top and the bottom edge. */
export type DualRadialSpec = {
  baseColor: readonly number[];
  glowColor: readonly number[];
  topCenter: readonly number[];
  bottomCenter: readonly number[];
  topRadius: readonly number[];
  bottomRadius: readonly number[];
};

/** Stage 1 background A in the lineage: the sky's gold base, its paper glow, Zero's centres (0.5, 0) and (0.5, 1) and radii (0.85, 0.7). */
export const STAGE1_DUAL_RADIAL: DualRadialSpec = {
  baseColor: sceneRgb('playerSkyTop', 255).map(Math.round),
  glowColor: sceneRgb('playerSkyHorizon', 255).map(Math.round),
  topCenter: [0.5, 0],
  bottomCenter: [0.5, 1],
  topRadius: [0.85, 0.7],
  bottomRadius: [0.85, 0.7],
};

const smooth = (x: number) => x * x * (3 - 2 * x);

/** The glow amount (0 to 1) at normalised (u, v), v = 0 at the top: Zero's mix min(1, top + bottom), each a smoothed radial falloff. */
export function dualRadialMix(spec: DualRadialSpec, u: number, v: number): number {
  const falloff = (cx: number, cy: number, rx: number, ry: number) => {
    const d = Math.sqrt(((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2);
    return smooth(d >= 1 ? 0 : 1 - d);
  };
  const top = falloff(spec.topCenter[0]!, spec.topCenter[1]!, spec.topRadius[0]!, spec.topRadius[1]!);
  const bottom = falloff(spec.bottomCenter[0]!, spec.bottomCenter[1]!, spec.bottomRadius[0]!, spec.bottomRadius[1]!);
  return Math.min(1, top + bottom);
}

/** The RGBA pixels, row 0 at the top (the same order as Zero's 256 x 144 texture). */
export function dualRadialPixels(spec: DualRadialSpec, width: number, height: number): Uint8Array {
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x += 1) {
      const e = dualRadialMix(spec, x / (width - 1), v);
      const i = (y * width + x) * 4;
      for (let k = 0; k < 3; k += 1) out[i + k] = Math.round(spec.baseColor[k]! + (spec.glowColor[k]! - spec.baseColor[k]!) * e);
      out[i + 3] = 255;
    }
  }
  return out;
}

/** Zero's background texture, flipped so row 0 sits at the top of the screen (as Zero's flipY does). */
export function dualRadialTexture(spec: DualRadialSpec = STAGE1_DUAL_RADIAL): DataTexture {
  const width = 256;
  const height = 144;
  const tex = new DataTexture(dualRadialPixels(spec, width, height), width, height, RGBAFormat, UnsignedByteType);
  tex.flipY = true;
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
