const THUMB_EDGE = 320;
const RASTER = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

export async function sha256Hex(file: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Largest size that fits a THUMB_EDGE square; never enlarges. */
export function thumbSize(width: number, height: number): { width: number; height: number } {
  const scale = Math.min(1, THUMB_EDGE / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function videoSize(file: Blob): Promise<{ width: number; height: number } | null> {
  return new Promise((done) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    const finish = (size: { width: number; height: number } | null) => {
      URL.revokeObjectURL(url);
      done(size);
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () => finish({ width: video.videoWidth, height: video.videoHeight });
    video.onerror = () => finish(null);
    video.src = url;
  });
}

export type FileFacts = { width: number | null; height: number | null; thumbnail: Blob | null };

/** Size in pixels, and a webp thumbnail drawn on a canvas for images (the Free plan has no image transforms). */
export async function fileFacts(file: Blob, mime: string): Promise<FileFacts> {
  try {
    if (mime.startsWith('video/')) {
      const size = await videoSize(file);
      return { width: size?.width ?? null, height: size?.height ?? null, thumbnail: null };
    }
    if (!RASTER.has(mime)) return { width: null, height: null, thumbnail: null };
    const bitmap = await createImageBitmap(file);
    const size = thumbSize(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, size.width, size.height);
    const thumbnail = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/webp', 0.8));
    const facts = { width: bitmap.width, height: bitmap.height, thumbnail };
    bitmap.close();
    return facts;
  } catch {
    // A file the browser cannot decode still uploads; it just has no size or thumbnail.
    return { width: null, height: null, thumbnail: null };
  }
}
