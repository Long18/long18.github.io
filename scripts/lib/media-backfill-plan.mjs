// Pure planning for scripts/media-backfill.mjs: bucket objects in, folder and asset rows and reports out.
// Never plans a move, rename or delete of an object (docs/features/media-library/README.md).

const PUBLIC_MARK = '/storage/v1/object/public/media/';
const FORBIDDEN = /[/\\:*?"<>|]/g;
const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Object key for a stored reference (full public URL or bare key); null for site paths and empties. Mirrors public.media_key. */
export function keyFromRef(ref) {
  if (typeof ref !== 'string') return null;
  const value = ref.trim();
  if (!value || value.startsWith('/')) return null;
  if (/^https?:\/\//.test(value)) {
    const at = value.indexOf(PUBLIC_MARK);
    if (at < 0) return null;
    return value.slice(at + PUBLIC_MARK.length).split('?')[0] || null;
  }
  return value.split('?')[0];
}

/** Keys or key prefixes a repository file loads from the bucket. */
export function staticRefsIn(text) {
  const found = new Set();
  const pattern = /\/storage\/v1\/object\/public\/media\/([^"'`\s)?#<>]+)/g;
  for (const match of text.matchAll(pattern)) found.add(match[1].replace(/\/+$/, ''));
  return [...found];
}

function safeName(segment) {
  const cleaned = segment.replace(FORBIDDEN, '_').trim().slice(0, 255);
  return cleaned || '_';
}

/** Folder paths (as arrays of names) and asset rows for every object key not already an asset. */
export function planAssets(objects, existingKeys) {
  const known = new Set(existingKeys);
  const folders = new Map();
  const taken = new Map();
  const assets = [];
  for (const object of [...objects].sort((a, b) => byCodePoint(a.name, b.name))) {
    const parts = object.name.split('/');
    const folderPath = parts.slice(0, -1).map(safeName);
    for (let depth = 1; depth <= folderPath.length; depth += 1) {
      const sub = folderPath.slice(0, depth);
      folders.set(sub.join('/'), sub);
    }
    if (known.has(object.name)) continue;
    const folderKey = folderPath.join('/');
    const names = taken.get(folderKey) ?? new Set();
    taken.set(folderKey, names);
    const base = safeName(parts.at(-1) ?? object.name);
    let name = base;
    for (let n = 1; names.has(name.toLowerCase()); n += 1) {
      const dot = base.lastIndexOf('.');
      name = dot > 0 ? `${base.slice(0, dot)} (${n})${base.slice(dot)}` : `${base} (${n})`;
    }
    names.add(name.toLowerCase());
    assets.push({
      folderPath: folderKey,
      name,
      storage_path: object.name,
      mime_type: object.mimetype ?? null,
      size_bytes: object.size ?? null,
      checksum_sha256: object.checksum ?? null,
      status: 'ready',
    });
  }
  const folderList = [...folders.values()].sort((a, b) => a.length - b.length || byCodePoint(a.join('/'), b.join('/')));
  return { folders: folderList, assets };
}

function isUsed(key, refs) {
  return refs.some((ref) => ref.key === key || (ref.prefix && key.startsWith(`${ref.key}/`)));
}

/** Unused objects, broken references and duplicate checksums. */
export function buildReports(objects, refs) {
  const keys = new Set(objects.map((o) => o.name));
  const unused = objects.filter((o) => !isUsed(o.name, refs));
  const broken = refs.filter((ref) =>
    ref.prefix ? !objects.some((o) => o.name.startsWith(`${ref.key}/`)) : !keys.has(ref.key),
  );
  const byChecksum = new Map();
  for (const o of objects) {
    if (!o.checksum) continue;
    byChecksum.set(o.checksum, [...(byChecksum.get(o.checksum) ?? []), o.name]);
  }
  const duplicates = [...byChecksum.values()].filter((names) => names.length > 1);
  return { unused, broken, duplicates };
}
