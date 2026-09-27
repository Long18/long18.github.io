import { CanvasTexture, DataTexture, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';

const BLOB_RES = 128;

let shared: CanvasTexture | DataTexture | null = null;

function blobDataTexture(): DataTexture {
  const data = new Uint8Array(BLOB_RES * BLOB_RES * 4);
  const cx = BLOB_RES / 2;
  for (let y = 0; y < BLOB_RES; y += 1) {
    for (let x = 0; x < BLOB_RES; x += 1) {
      const dx = x - cx;
      const dy = y - cx;
      const t = Math.min(1, Math.hypot(dx, dy) / cx);
      const a = Math.round(255 * (t <= 1 ? 0.6 * (1 - t) : 0));
      const i = (y * BLOB_RES + x) * 4;
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = a;
    }
  }
  const texture = new DataTexture(data, BLOB_RES, BLOB_RES, RGBAFormat, UnsignedByteType);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** One soft radial blob for contact shadows (scene.js shadowTexture). */
export function getShadowBlobTexture(): CanvasTexture | DataTexture {
  if (shared) return shared;

  if (typeof document === 'undefined') {
    shared = blobDataTexture();
    return shared;
  }

  const paint = Object.assign(document.createElement('canvas'), {
    width: BLOB_RES,
    height: BLOB_RES,
  });
  const ctx = paint.getContext('2d');
  if (!ctx) {
    shared = blobDataTexture();
    return shared;
  }

  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgb(255 255 255 / 0.6)');
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, BLOB_RES, BLOB_RES);

  shared = new CanvasTexture(paint);
  shared.colorSpace = SRGBColorSpace;
  return shared;
}

/** Test-only: drop the shared blob so dispose tests can run in isolation. */
export function resetShadowBlobTextureForTests(): void {
  shared?.dispose();
  shared = null;
}