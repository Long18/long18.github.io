import { SRGBColorSpace, Texture, TextureLoader } from 'three';

const loader = new TextureLoader();
const byUrl = new Map<string, Texture>();
const pending = new Set<string>();

/** One decoded cover texture per URL (original colours). */
export function textureForUrl(url: string, onLoad: (tex: Texture) => void): Texture | null {
  const hit = byUrl.get(url);
  if (hit) {
    onLoad(hit);
    return hit;
  }
  if (pending.has(url)) return null;
  pending.add(url);
  loader.load(
    url,
    (tex) => {
      tex.colorSpace = SRGBColorSpace;
      byUrl.set(url, tex);
      pending.delete(url);
      onLoad(tex);
    },
    undefined,
    () => pending.delete(url),
  );
  return null;
}

export function disposeTextureCache(): void {
  for (const tex of byUrl.values()) tex.dispose();
  byUrl.clear();
  pending.clear();
}