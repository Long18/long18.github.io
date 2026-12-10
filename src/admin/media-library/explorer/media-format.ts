const KIND: Record<string, string> = {
  'image/png': 'PNG image',
  'image/jpeg': 'JPEG image',
  'image/webp': 'WebP image',
  'image/gif': 'GIF animation',
  'video/mp4': 'MP4 video',
  'video/webm': 'WebM video',
  'application/pdf': 'PDF',
  'model/gltf-binary': '3D model',
  'application/zip': 'Zip archive',
  'application/wasm': 'WebAssembly',
  'application/javascript': 'Script',
  'application/json': 'JSON',
  'application/vnd.android.package-archive': 'Android app',
};

export function fileTypeLabel(mime: string | null, name: string): string {
  if (mime && KIND[mime]) return KIND[mime];
  const ext = name.includes('.') ? name.split('.').pop()?.toUpperCase() : null;
  return ext ? `${ext} file` : 'File';
}

export function isImage(mime: string | null): boolean {
  return Boolean(mime?.startsWith('image/'));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));
