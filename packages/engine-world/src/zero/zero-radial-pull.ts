import { Mesh, PlaneGeometry, ShaderMaterial, type Object3D } from 'three';

import { sceneGlsl } from '../../../styles/scene-rgb';
import type { SceneColour } from '../../../styles/scene-palette';

/* Zero's `radialPull` overlay (`pg` of the original page): an edge darkening whose alpha runs from the top edge to the bottom. */
export type RadialPullSpec = {
  top: readonly [left: number, centre: number, right: number];
  bottom: readonly [left: number, centre: number, right: number];
  centreAlpha: number;
  centreSigma: number;
};

/** Stage 2's foreground (`stage2Foreground`): clear at the top, dark in the bottom corners, cleared round the centre. */
export const STAGE2_RADIAL_PULL: RadialPullSpec = { top: [0.03, 0, 0.03], bottom: [1, 0.35, 1], centreAlpha: 0, centreSigma: 0.25 };

/** The overlay's alpha at (u, v), both 0 to 1, v = 0 at the top: Zero's quadratic across x, linear down y, Gaussian at the centre. */
export function radialPullAlpha(spec: RadialPullSpec, u: number, v: number): number {
  const across = ([l, c, r]: readonly number[]) => l! * (2 * u * u - 3 * u + 1) + c! * (-4 * u * u + 4 * u) + r! * (2 * u * u - u);
  const top = across(spec.top);
  let a = top + (across(spec.bottom) - top) * v;
  const g = Math.exp(-((u - 0.5) ** 2 + (v - 0.5) ** 2) / (2 * spec.centreSigma ** 2));
  a += (spec.centreAlpha - a) * g;
  return Math.min(1, Math.max(0, a));
}

const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`;

/** The overlay as a full-screen quad on the camera, in `colour`, drawn after the scene's transparent layers and before the lines. */
export function buildRadialPull(camera: Object3D | undefined, spec: RadialPullSpec, colour: SceneColour) {
  const [tl, tc, tr] = spec.top;
  const [bl, bc, br] = spec.bottom;
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: /* glsl */ `varying vec2 vUv;
float across(vec3 k, float u) { return k.x * (2.0 * u * u - 3.0 * u + 1.0) + k.y * (-4.0 * u * u + 4.0 * u) + k.z * (2.0 * u * u - u); }
void main() {
  float u = vUv.x; float v = 1.0 - vUv.y;
  float top = across(vec3(${tl}, ${tc}, ${tr}), u);
  float a = mix(top, across(vec3(${bl}, ${bc}, ${br}), u), v);
  float g = exp(-((u - 0.5) * (u - 0.5) + (v - 0.5) * (v - 0.5)) / ${(2 * spec.centreSigma ** 2).toFixed(4)});
  a = clamp(mix(a, ${spec.centreAlpha.toFixed(3)}, g), 0.0, 1.0);
  gl_FragColor = vec4(vec3(${sceneGlsl(colour)}), a);
}`,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5; // after the hand (0) and shards (2), before the stage lines (10)
  camera?.add(mesh);
  return {
    mesh,
    dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
