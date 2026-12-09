/** A file to upload and the folders it sat in, relative to what was dropped or picked. */
export type PickedFile = { file: File; dirs: string[] };

type Entry = {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file?: (ok: (file: File) => void, fail: (error: unknown) => void) => void;
  createReader?: () => { readEntries: (ok: (entries: Entry[]) => void, fail: (error: unknown) => void) => void };
};

/** Must run inside the drop handler: the browser empties the list once the event is over. */
export function entriesFromDrop(items: DataTransferItemList): (Entry | File)[] {
  const out: (Entry | File)[] = [];
  for (const item of Array.from(items)) {
    if (item.kind !== 'file') continue;
    const entry = item.webkitGetAsEntry?.() as Entry | null | undefined;
    const file = entry ? null : item.getAsFile();
    if (entry) out.push(entry);
    else if (file) out.push(file);
  }
  return out;
}

async function readAll(entry: Entry): Promise<Entry[]> {
  const reader = entry.createReader!();
  const all: Entry[] = [];
  // readEntries returns at most ~100 at a time; an empty batch means the folder is done.
  for (;;) {
    const batch = await new Promise<Entry[]>((ok, fail) => reader.readEntries(ok, fail));
    if (!batch.length) return all;
    all.push(...batch);
  }
}

async function walk(entry: Entry, dirs: string[], out: PickedFile[]): Promise<void> {
  if (entry.isFile && entry.file) {
    const file = await new Promise<File>((ok, fail) => entry.file!(ok, fail));
    out.push({ file, dirs });
  } else if (entry.isDirectory) {
    for (const child of await readAll(entry)) await walk(child, [...dirs, entry.name], out);
  }
}

/** Every file under the dropped items, keeping sub-folders; hidden files (.DS_Store) are left out. */
export async function filesFromEntries(entries: (Entry | File)[]): Promise<PickedFile[]> {
  const out: PickedFile[] = [];
  for (const entry of entries) {
    if (entry instanceof File) out.push({ file: entry, dirs: [] });
    else await walk(entry, [], out);
  }
  return out.filter((p) => !p.file.name.startsWith('.'));
}

/** Files from an input; a folder input fills webkitRelativePath ("folder/sub/name.png"). */
export function filesFromInput(list: FileList | File[]): PickedFile[] {
  return Array.from(list)
    .filter((file) => !file.name.startsWith('.'))
    .map((file) => ({ file, dirs: (file.webkitRelativePath || '').split('/').slice(0, -1) }));
}
