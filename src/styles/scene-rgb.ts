import { SCENE_COLOURS, type SceneColour } from './scene-palette';

/** A scene colour as raw sRGB channels 0..1 times `scale` (not linearised), the way shader uniforms take a colour. */
export function sceneRgb(key: SceneColour, scale = 1): [number, number, number] {
  const hex = SCENE_COLOURS[key];
  return [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) * scale) as [number, number, number];
}

/** The same channels as a GLSL argument list (`0.502, 0.502, 0.502`) for a colour baked into a shader string. */
export const sceneGlsl = (key: SceneColour): string => sceneRgb(key).map((c) => c.toFixed(3)).join(', ');

/** A scene colour with alpha 0..1 as an 8-digit hex, for a 2D canvas. */
export const sceneAlpha = (key: SceneColour, alpha: number): string =>
  `${SCENE_COLOURS[key]}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
