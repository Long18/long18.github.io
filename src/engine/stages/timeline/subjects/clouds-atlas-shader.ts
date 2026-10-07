import { Color, ShaderMaterial, type Texture } from 'three';

import type { StagePalette } from '../../stage-context';
import type { DisposalTracker } from '../../disposal-tracker';

const VERTEX = `
attribute float aCell;
attribute float aFade;
varying vec2 vUv;
varying float vCell;
varying float vFade;
void main() {
  vUv = uv;
  vCell = aCell;
  vFade = aFade;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = `
uniform sampler2D uAtlas;
uniform vec3 uLit;
uniform vec3 uShade;
uniform float uFade;
varying vec2 vUv;
varying float vCell;
varying float vFade;
void main() {
  float col = mod(vCell, 3.0);
  float row = floor(vCell / 3.0);
  vec2 atlasUv = vec2((col + vUv.x) / 3.0, ((1.0 - row) + vUv.y) * 0.5);
  float b = texture2D(uAtlas, atlasUv).r;
  float alpha = smoothstep(0.03, 0.8, b) * vFade * uFade;
  gl_FragColor = vec4(mix(uShade, uLit, smoothstep(0.35, 0.95, b)), alpha);
}`;

export function createCloudAtlasMaterial(
  atlas: Texture,
  palette: StagePalette,
  tracker: DisposalTracker,
): ShaderMaterial {
  const lit = new Color(palette.paper).multiplyScalar(1.12);
  const shade = lit.clone().lerp(new Color(palette.ink), 0.2);
  return tracker.track(
    new ShaderMaterial({
      uniforms: {
        uAtlas: { value: atlas },
        uLit: { value: lit },
        uShade: { value: shade },
        uFade: { value: 1 },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
}

export const CLOUD_CELL_ASPECT = (1280 / 3) / (720 / 2);