import { Vector2, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { sceneGlsl } from '../../../styles/scene-rgb';

/** Uniforms shared by every hand that carries Zero's hold ripple. */
export function handRippleUniforms() {
  return { uRippleTime: { value: 0 }, uRippleIntensity: { value: 0 }, uRippleResolution: { value: new Vector2(1, 1) }, uRippleHw: { value: 0.75 } };
}

export type HandRippleUniforms = ReturnType<typeof handRippleUniforms>;

/* Zero's hand ripple (`USE_RIPPLE` in the hands' shader of the original page): a yellow ring from the screen centre, added in linear light. */
const RIPPLE = /* glsl */ `
if (uRippleIntensity > 0.001) {
  vec2 screenUv = gl_FragCoord.xy / uRippleResolution;
  vec2 centered = screenUv - 0.5;
  centered.x *= uRippleResolution.x / uRippleResolution.y;
  float dist = length(centered) * 2.0;
  float speed = mix(1.6, 6.0, clamp(uRippleTime / 3.0, 0.0, 1.0));
  float waveFront = mix(1.8, -0.9, fract(uRippleTime * speed));
  float hw = uRippleHw;
  float pulse = smoothstep(waveFront - hw, waveFront, dist) * smoothstep(waveFront + hw, waveFront, dist);
  gl_FragColor.rgb += vec3(${sceneGlsl('playerGlow')}) * pulse * uRippleIntensity * gl_FragColor.a;
}
#include <colorspace_fragment>`;

/** Adds the ripple to a built-in material, before its colour space conversion. */
export function patchHandRipple(material: Material, uniforms: HandRippleUniforms, key: string) {
  const before = material.onBeforeCompile.bind(material); // keeps the skin blend of `zero-skin.ts`
  const baseKey = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms, renderer) => {
    before(shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRippleTime;\nuniform float uRippleIntensity;\nuniform vec2 uRippleResolution;\nuniform float uRippleHw;')
      .replace('#include <colorspace_fragment>', RIPPLE);
  };
  material.customProgramCacheKey = () => `${baseKey()}-zero-hand-ripple-${key}`;
}
