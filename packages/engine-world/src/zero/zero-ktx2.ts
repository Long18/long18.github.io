import type { CompressedTexture } from 'three';
import { WebGLRenderer } from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';

let loader: KTX2Loader | null = null;

/** One KTX2 loader for the Zero atlases; GPU format support is detected on a throwaway context so no set needs the renderer. */
function shared(): KTX2Loader {
  if (loader) return loader;
  const probe = new WebGLRenderer();
  loader = new KTX2Loader().setTranscoderPath(`${import.meta.env.BASE_URL}vendor/basis/`).detectSupport(probe);
  probe.dispose();
  probe.forceContextLoss();
  return loader;
}

/** A Basis-compressed atlas under `public/assets/zero/atlases/`, uploaded as it is (glTF UVs expect no flip). */
export const loadZeroAtlas = (name: string): Promise<CompressedTexture> => shared().loadAsync(zeroUrl(`atlases/${name}.ktx2`));
