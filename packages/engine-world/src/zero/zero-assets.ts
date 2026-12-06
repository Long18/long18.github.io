import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const base = import.meta.env.BASE_URL;

/** A file under `public/assets/zero/` (trial assets from Zero University; see docs/assets/manifest.md, no licence). */
export const zeroUrl = (path: string): string => `${base}assets/zero/${path}`;

/** A glTF loader whose Draco decoder is served from this site, not a CDN. `dispose` frees the decoder workers. */
export function createZeroLoader(): { loader: GLTFLoader; dispose: () => void } {
  const draco = new DRACOLoader().setDecoderPath(`${base}vendor/draco/`).setDecoderConfig({ type: 'wasm' });
  return { loader: new GLTFLoader().setDRACOLoader(draco), dispose: () => draco.dispose() };
}
