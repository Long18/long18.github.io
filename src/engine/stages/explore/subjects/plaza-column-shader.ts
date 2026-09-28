import { Color, ShaderMaterial } from 'three';

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform vec3 uColor;
uniform float uGrow;
uniform float uOpacity;

void main() {
  float side = 1.0 - smoothstep(0.1, 0.5, abs(vUv.x - 0.5));
  float rise = 1.0 - smoothstep(uGrow - 0.15, uGrow, vUv.y);
  float fall = pow(1.0 - vUv.y, 1.4);
  gl_FragColor = vec4(uColor, side * rise * fall * 0.6 * uOpacity);
}
`;

export type PlazaColumnMaterial = ShaderMaterial & {
  uniforms: {
    uColor: { value: Color };
    uGrow: { value: number };
    uOpacity: { value: number };
  };
};

export function createPlazaColumnMaterial(color: string): PlazaColumnMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uColor: { value: new Color(color) },
      uGrow: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
  }) as PlazaColumnMaterial;
}