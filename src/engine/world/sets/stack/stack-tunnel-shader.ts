import { Color, type WebGLProgramParametersWithUniforms } from 'three';
import { SCENE_COLOURS } from '../../../../styles/scene-palette';

/** Uniforms Zero's tunnel patch (`cS` of the original page) reads; z values and widths are in world units. */
export function tunnelUniforms() {
  return {
    uPulseTime: { value: 0 },
    uPulseFreq: { value: 0.1 },
    uPulseWidth: { value: 0.05 },
    uPulseGain: { value: 3 },
    uPlaneGlowZ: { value: 0 },
    uPlaneGlowStrength: { value: 0 },
    uPlaneGlowWidth: { value: 2 },
    uPlaneGlowColor: { value: new Color(SCENE_COLOURS.stackTunnelExit) },
    uBandFreq: { value: 1 / 0.67 },
    uBandWidth: { value: 0.445 },
    uBandOrigin: { value: 0 },
    uFadeYMin: { value: 0 },
    uFadeYEnd: { value: 0 },
  };
}

export type TunnelUniforms = ReturnType<typeof tunnelUniforms>;

/**
 * Zero's tunnel patch, copied: a travelling emissive pulse, a glow band at the exit plane, and the black bands that leave
 * only thin lit rings (rgb *= 1 - mask, opaque mode). `fade` adds the entrance fade of the first copy (alpha by model y).
 */
export function patchTunnel(shader: WebGLProgramParametersWithUniforms, uniforms: TunnelUniforms, fade: boolean) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vTunnelZ;\nvarying float vModelY;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTunnelZ = (modelMatrix * vec4(transformed, 1.0)).z;\nvModelY = position.y;');
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
varying float vTunnelZ;
varying float vModelY;
uniform float uPulseTime; uniform float uPulseFreq; uniform float uPulseWidth; uniform float uPulseGain;
uniform float uPlaneGlowZ; uniform float uPlaneGlowStrength; uniform float uPlaneGlowWidth; uniform vec3 uPlaneGlowColor;
uniform float uBandFreq; uniform float uBandWidth; uniform float uBandOrigin;
uniform float uFadeYMin; uniform float uFadeYEnd;`,
    )
    .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
{
  float q = fract(vTunnelZ * uPulseFreq + uPulseTime);
  float bd = min(q, 1.0 - q);
  float band = 1.0 - smoothstep(0.0, uPulseWidth, bd);
  totalEmissiveRadiance *= 1.0 + uPulseGain * band;
}
{
  float gd = abs(vTunnelZ - uPlaneGlowZ);
  float gband = 1.0 - smoothstep(0.0, uPlaneGlowWidth, gd);
  totalEmissiveRadiance += uPlaneGlowColor * (uPlaneGlowStrength * gband);
}`,
    )
    .replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
{
  float bq = fract((vTunnelZ - uBandOrigin) * uBandFreq);
  float bdist = min(bq, 1.0 - bq);
  float bmask = 1.0 - step(uBandWidth, bdist);
  gl_FragColor.rgb *= 1.0 - bmask;
}${fade ? '\ngl_FragColor.a *= smoothstep(uFadeYMin, uFadeYEnd, vModelY);' : ''}`,
    );
}
