import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  ShadowMaterial,
  type Texture,
} from 'three';

const SIZE = 256;
const STEP = 32;
const PAPER = [244, 243, 239] as const;
/** Ink at 6% over paper: the faint grid line colour. */
const LINE = [231, 230, 226] as const;

/** One ink-lined paper texture for the world ground; built from pixels so it needs no DOM. */
export function createGroundTexture(): Texture {
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const c = x % STEP === 0 || y % STEP === 0 ? LINE : PAPER;
      const i = (y * SIZE + x) * 4;
      data[i] = c[0];
      data[i + 1] = c[1];
      data[i + 2] = c[2];
      data[i + 3] = 255;
    }
  }
  const tex = new DataTexture(data, SIZE, SIZE);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = SRGBColorSpace;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Large paper ground: unlit so it reads as the same paper as the fog and page (a lit plane reads grey),
 * with a shadow-only overlay sharing its geometry.
 */
export function createGroundPlane(tex: Texture, receiveShadow: boolean): Mesh {
  const geometry = new PlaneGeometry(240, 240);
  const ground = new Mesh(geometry, new MeshBasicMaterial({ map: tex }));
  ground.rotation.x = -Math.PI / 2;
  if (receiveShadow) {
    const shade = new Mesh(geometry, new ShadowMaterial({ opacity: 0.14 }));
    shade.position.z = 0.002;
    shade.receiveShadow = true;
    ground.add(shade);
  }
  return ground;
}

/** Releases the ground's geometry and both materials. */
export function disposeGroundPlane(ground: Mesh): void {
  ground.geometry.dispose();
  for (const mesh of [ground, ...ground.children]) ((mesh as Mesh).material as Material).dispose();
}
