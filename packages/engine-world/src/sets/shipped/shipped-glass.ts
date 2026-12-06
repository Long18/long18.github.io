import { DoubleSide, MeshPhysicalMaterial, type Texture } from 'three';

import { sceneGlsl } from '../../../../styles/scene-rgb';

/*
 * Zero's glass shard composite (`J_` of the original page), run on the shard itself: the scene behind is three's transmission
 * capture, shifted on screen along the shard's view normal (uRefraction 0.25) plus the frost map's push (strength 0.3),
 * split into red, green and blue (uDispersion 0.15), with Zero's Fresnel sheen (power 10) and a highlight where faces meet
 * (0.15). Zero finds edges from a normal mask in screen space; here the normal's screen derivatives stand in for it.
 */
const GLASS = /* glsl */ `
{
  vec2 suv = gl_FragCoord.xy / transmissionSamplerSize;
  vec3 vn = normalize(vNormal);
  vec2 nxy = vn.xy;
  float nz = sqrt(max(0.0, 1.0 - dot(nxy, nxy)));
  float rm = texture2D(normalMap, vNormalMapUv).r;
  vec2 offset = nxy * 0.25 + (rm - 0.5) * 0.3 * nxy;
  vec3 glass = vec3(
    texture2D(transmissionSamplerMap, suv + offset * 0.85).r,
    texture2D(transmissionSamplerMap, suv + offset).g,
    texture2D(transmissionSamplerMap, suv + offset * 1.15).b
  );
  float fresnel = 0.04 + 0.96 * pow(1.0 - nz, 10.0);
  glass += vec3(${sceneGlsl('shippedGlassGlow')}) * fresnel;
  float dN = length(fwidth(vn.xy));
  glass += vec3(${sceneGlsl('shippedGlassGlow')}) * smoothstep(0.02, 0.15, dN) * 0.15;
  outgoingLight = glass;
  diffuseColor.a = 1.0;
}
#include <opaque_fragment>`;

/** The shards' material: transmission only so three captures the scene behind; Zero's composite replaces the lighting. */
export function buildShardGlass(frostNormal: Texture) {
  const material = new MeshPhysicalMaterial({ transmission: 1, roughness: 0, metalness: 0, normalMap: frostNormal, side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', GLASS);
  };
  material.customProgramCacheKey = () => 'zero-shard-glass';
  return material;
}
