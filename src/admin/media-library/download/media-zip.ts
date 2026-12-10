import { Zip, ZipPassThrough } from 'fflate';

import type { MediaAsset, MediaSelection } from '../data/media-types';
import type { MediaIndex } from '../explorer/media-index';

export type ZipEntry = { path: string; key: string; size: number };

/** Ask before building a zip this big: it is held in memory until saved. */
export const ZIP_WARN_BYTES = 500 * 1024 ** 2;

/** "name (2).ext" for the second file with a path already taken. */
function unique(path: string, taken: Set<string>): string {
  let candidate = path;
  for (let n = 2; taken.has(candidate.toLowerCase()); n += 1) {
    const dot = path.lastIndexOf('.');
    const slash = path.lastIndexOf('/');
    candidate = dot > slash + 1 ? `${path.slice(0, dot)} (${n})${path.slice(dot)}` : `${path} (${n})`;
  }
  taken.add(candidate.toLowerCase());
  return candidate;
}

// A folder named "." or ".." would let an unzip tool write outside its target folder.
const segment = (name: string) => (name === '.' || name === '..' ? '_' : name);

/** The files a selection holds, folders walked to the bottom, each with its path inside the zip. */
export function zipEntries(index: MediaIndex, selection: MediaSelection): ZipEntry[] {
  const taken = new Set<string>();
  const seenAssets = new Set<string>();
  const out: ZipEntry[] = [];
  const add = (a: MediaAsset, dir: string) => {
    if (seenAssets.has(a.id)) return; // also chosen inside a chosen folder
    seenAssets.add(a.id);
    out.push({ path: unique(`${dir}${segment(a.name)}`, taken), key: a.storage_path, size: a.size_bytes ?? 0 });
  };
  const walk = (folderId: string, dir: string, seen: Set<string>) => {
    if (seen.has(folderId)) return;
    seen.add(folderId);
    for (const a of index.childAssets.get(folderId) ?? []) add(a, dir);
    for (const f of index.childFolders.get(folderId) ?? []) walk(f.id, `${dir}${segment(f.name)}/`, seen);
  };
  for (const id of selection.folderIds) {
    const folder = index.folders.get(id);
    if (folder) walk(id, `${segment(folder.name)}/`, new Set());
  }
  const assets = new Map([...index.childAssets.values()].flat().map((a) => [a.id, a]));
  for (const id of selection.assetIds) {
    const a = assets.get(id);
    if (a) add(a, '');
  }
  return out;
}

/**
 * Stream each file into a zip without recompressing (images and video are compressed already).
 * shortcut: the finished zip is one Blob in memory; switch to a streamed save if folders pass the warning size.
 */
export async function buildZip(
  entries: ZipEntry[],
  fetchFile: (key: string) => Promise<Response>,
  onFile?: (done: number) => void,
): Promise<Blob> {
  const chunks: Uint8Array[] = [];
  let fail: (error: unknown) => void = () => {};
  const finished = new Promise<Blob>((resolve, reject) => {
    fail = reject;
    const zip = new Zip((error, data, final) => {
      if (error) return reject(error);
      chunks.push(data);
      if (final) resolve(new Blob(chunks as BlobPart[], { type: 'application/zip' }));
    });
    void (async () => {
      for (const [i, entry] of entries.entries()) {
        const response = await fetchFile(entry.key);
        if (!response.ok || !response.body) throw new Error(`fetch ${entry.path}: ${response.status}`);
        const file = new ZipPassThrough(entry.path);
        zip.add(file);
        const reader = response.body.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          file.push(value);
        }
        file.push(new Uint8Array(0), true);
        onFile?.(i + 1);
      }
      zip.end();
    })().catch(reject);
  });
  try {
    return await finished;
  } catch (error) {
    fail(error);
    throw error;
  }
}
