import { AdditiveBlending, CustomBlending, DstColorFactor, Mesh, PlaneGeometry, ShaderMaterial, ZeroFactor, type Object3D, type PerspectiveCamera } from 'three';
import { sceneGlsl } from '../../../styles/scene-rgb';

/*
 * The end of Zero's foreground pass (`h_` of the original page) as two screen quads on the camera: the mint ripple ring
 * (added), then the exposure and red tint (multiplied: rgb * exposure, green * mix(1, .15, red), blue * mix(1, .10, red)).
 * shortcut: no contrast term (a multiply cannot express it); upgrade when the world gets a post pass.
 */
const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`;

const RIPPLE = /* glsl */ `varying vec2 vUv;
uniform float uRippleStrength; uniform float uRippleTime; uniform float uRippleHw; uniform float uViewportAspect;
void main() {
  float rt = uRippleTime;
  vec2 centered = vUv - 0.5;
  centered.x *= uViewportAspect;
  float dist = length(centered) * 2.0;
  float speed = mix(1.6, 6.0, clamp(rt / 3.0, 0.0, 1.0));
  float waveFront = mix(1.8, -0.9, fract(rt * speed));
  float hw = uRippleHw;
  float pulse = smoothstep(waveFront - hw, waveFront, dist) * smoothstep(waveFront + hw, waveFront, dist);
  float rIntensity = smoothstep(0.0, 0.4, rt) * uRippleStrength;
  gl_FragColor = vec4(vec3(${sceneGlsl('playerGlow')}) * pulse * rIntensity, 1.0);
}`;

const GRADE = /* glsl */ `uniform float uExposure; uniform float uRedTint;
void main() { gl_FragColor = vec4(uExposure, uExposure * mix(1.0, 0.15, uRedTint), uExposure * mix(1.0, 0.10, uRedTint), 1.0); }`;

function quad(fragmentShader: string, uniforms: Record<string, { value: number }>, order: number) {
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  return { mesh, material };
}

/** Zero's hold and gate grade over everything the camera draws. `set` per frame; it hides itself at rest. */
export function buildZeroGrade(camera: Object3D | undefined) {
  const ripple = quad(RIPPLE, { uRippleStrength: { value: 0 }, uRippleTime: { value: 0 }, uRippleHw: { value: 0.75 }, uViewportAspect: { value: 1 } }, 998);
  ripple.material.blending = AdditiveBlending;
  const grade = quad(GRADE, { uExposure: { value: 1 }, uRedTint: { value: 0 } }, 999);
  Object.assign(grade.material, { blending: CustomBlending, blendSrc: DstColorFactor, blendDst: ZeroFactor });
  camera?.add(ripple.mesh, grade.mesh);
  const u = (m: ShaderMaterial, k: string) => m.uniforms[k]!;
  return {
    /** exposure 1 and red 0 are neutral; strength 0 is no ripple. */
    set(exposure: number, red: number, strength = 0, time = 0, hw = 0.75) {
      u(grade.material, 'uExposure').value = exposure;
      u(grade.material, 'uRedTint').value = red;
      grade.mesh.visible = exposure < 0.999 || red > 0.001;
      u(ripple.material, 'uRippleStrength').value = strength;
      u(ripple.material, 'uRippleTime').value = time;
      u(ripple.material, 'uRippleHw').value = hw;
      u(ripple.material, 'uViewportAspect').value = (camera as PerspectiveCamera | undefined)?.aspect ?? 1;
      ripple.mesh.visible = strength > 0.001;
    },
    hide() {
      ripple.mesh.visible = false;
      grade.mesh.visible = false;
    },
    dispose() {
      for (const q of [ripple, grade]) {
        q.mesh.removeFromParent();
        q.mesh.geometry.dispose();
        q.material.dispose();
      }
    },
  };
}
