import { describe, expect, it, vi } from 'vitest';

import { MediaError } from '../../../src/admin/media-library/data/media-error';
import { sha256Hex, thumbSize } from '../../../src/admin/media-library/upload/file-facts';
import { filesFromEntries, filesFromInput } from '../../../src/admin/media-library/upload/upload-entries';
import {
  runUploadJob,
  type JobDeps,
  type JobState,
  type UploadItem,
} from '../../../src/admin/media-library/upload/upload-job';
import { UploadCancelled } from '../../../src/admin/media-library/upload/tus-upload';
import { uploadMime, uploadProblem } from '../../../src/admin/media-library/upload/upload-rules';

const MB = 1024 * 1024;

describe('upload rules', () => {
  it('reads the type from the extension when the browser gives none', () => {
    expect(uploadMime({ name: 'ship.glb', type: '' })).toBe('model/gltf-binary');
    expect(uploadMime({ name: 'a.PNG', type: 'image/png' })).toBe('image/png');
    expect(uploadMime({ name: 'notes.txt', type: '' })).toBe('');
  });

  it('applies the same limits as media_upload_limit', () => {
    expect(uploadProblem('image/png', 8 * MB)).toBeNull();
    expect(uploadProblem('image/png', 8 * MB + 1)).toBe('too_large');
    expect(uploadProblem('image/gif', 10 * MB)).toBeNull();
    expect(uploadProblem('application/pdf', 6 * MB)).toBe('too_large');
    expect(uploadProblem('image/svg+xml', 10)).toBe('type_not_allowed');
    expect(uploadProblem('image/png', 0)).toBe('too_large');
  });
});

describe('file facts', () => {
  it('hashes like sha256sum', async () => {
    expect(await sha256Hex(new Blob(['abc']))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('fits thumbnails in 320 px without enlarging', () => {
    expect(thumbSize(1280, 640)).toEqual({ width: 320, height: 160 });
    expect(thumbSize(100, 400)).toEqual({ width: 80, height: 320 });
    expect(thumbSize(60, 40)).toEqual({ width: 60, height: 40 });
  });
});

describe('dropped files', () => {
  const file = (name: string) => new File(['x'], name);
  const fileEntry = (name: string) => ({ isFile: true, isDirectory: false, name, file: (ok: (f: File) => void) => ok(file(name)) });
  const dirEntry = (name: string, children: object[]) => {
    const batches = [children, []];
    return {
      isFile: false,
      isDirectory: true,
      name,
      createReader: () => ({ readEntries: (ok: (e: object[]) => void) => ok(batches.shift() ?? []) }),
    };
  };

  it('keeps sub-folders and leaves hidden files out', async () => {
    const tree = dirEntry('shots', [fileEntry('a.png'), fileEntry('.DS_Store'), dirEntry('raw', [fileEntry('b.png')])]);
    const picked = await filesFromEntries([tree as never, file('loose.png')]);
    expect(picked.map((p) => [p.dirs.join('/'), p.file.name])).toEqual([
      ['shots', 'a.png'],
      ['shots/raw', 'b.png'],
      ['', 'loose.png'],
    ]);
  });

  it('reads folders from a folder input', () => {
    const f = file('c.png');
    Object.defineProperty(f, 'webkitRelativePath', { value: 'shots/raw/c.png' });
    expect(filesFromInput([f, file('d.png')]).map((p) => p.dirs)).toEqual([['shots', 'raw'], []]);
  });
});

function setup(overrides: Partial<JobDeps> = {}) {
  const calls: string[] = [];
  const deps: JobDeps = {
    checksum: vi.fn(async () => 'sum'),
    findDuplicate: vi.fn(async () => null),
    resolveFolder: vi.fn(async (parent: string | null, dirs: string[]) => (dirs.length ? 'sub' : parent)),
    begin: vi.fn(async () => ({ asset_id: 'A', version: 1, storage_path: 'portfolio/assets/A/1.png', name: 'a.png' })),
    transfer: vi.fn((_file: Blob, path: string, _mime: string, onProgress: (f: number) => void) => {
      calls.push(`transfer ${path}`);
      onProgress(0.5);
      return { done: Promise.resolve(), pause: () => {}, resume: () => {}, cancel: async () => {} };
    }),
    facts: vi.fn(async () => ({ width: 4, height: 2, thumbnail: new Blob(['t']) })),
    putThumbnail: vi.fn(async (path: string) => void calls.push(`thumb ${path}`)),
    finalize: vi.fn(async () => void calls.push('finalize')),
    ...overrides,
  };
  const item: UploadItem = {
    id: 'u1',
    name: 'a.png',
    size: 10,
    parentId: 'root',
    dirs: ['shots'],
    status: 'queued',
    progress: 0,
    error: null,
    duplicateOf: null,
    conflict: null,
    allowDuplicate: false,
  };
  const job: JobState = { file: new Blob(['x']), mime: 'image/png', cancelled: false };
  const reports: Partial<UploadItem>[] = [];
  const run = (it: UploadItem = item) => runUploadJob(it, job, deps, (p) => reports.push(p));
  return { calls, deps, item, job, reports, run, last: () => reports.at(-1) };
}

describe('runUploadJob', () => {
  it('sends the bytes, then the thumbnail, then confirms', async () => {
    const s = setup();
    await s.run();
    expect(s.deps.begin).toHaveBeenCalledWith({ folderId: 'sub', name: 'a.png', mime: 'image/png', size: 10 }, null);
    expect(s.calls).toEqual(['transfer portfolio/assets/A/1.png', 'thumb portfolio/assets/A/thumb.webp', 'finalize']);
    expect(s.deps.finalize).toHaveBeenCalledWith(
      expect.objectContaining({ assetId: 'A', version: 1, checksum: 'sum', width: 4, height: 2 }),
    );
    expect(s.last()).toEqual({ status: 'done' });
  });

  it('refuses a type Storage would refuse, before any request', async () => {
    const s = setup();
    s.job.mime = 'image/svg+xml';
    await s.run();
    expect(s.last()).toEqual({ status: 'failed', error: 'type_not_allowed' });
    expect(s.deps.checksum).not.toHaveBeenCalled();
  });

  it('stops on a duplicate until the owner says upload anyway', async () => {
    const s = setup({ findDuplicate: vi.fn(async () => 'old.png') });
    await s.run();
    expect(s.last()).toEqual({ status: 'duplicate', duplicateOf: 'old.png' });
    expect(s.deps.begin).not.toHaveBeenCalled();
    await s.run({ ...s.item, allowDuplicate: true });
    expect(s.last()).toEqual({ status: 'done' });
  });

  it('stops on a name clash, then passes the choice to begin', async () => {
    const begin = vi
      .fn()
      .mockRejectedValueOnce(new MediaError('name_conflict', 'a.png', 'name_conflict'))
      .mockResolvedValueOnce({ asset_id: 'A', version: 3, storage_path: 'portfolio/assets/A/3.png', replace: true });
    const s = setup({ begin });
    await s.run();
    expect(s.last()).toEqual({ status: 'conflict' });
    await s.run({ ...s.item, conflict: 'replace' });
    expect(begin).toHaveBeenLastCalledWith(expect.anything(), 'replace');
    expect(s.deps.finalize).toHaveBeenCalledWith(expect.objectContaining({ version: 3 }));
  });

  it('ends quietly when the choice was skip', async () => {
    const s = setup({ begin: vi.fn(async () => ({ skipped: true as const })) });
    await s.run({ ...s.item, conflict: 'skip' });
    expect(s.last()).toEqual({ status: 'skipped' });
    expect(s.deps.transfer).not.toHaveBeenCalled();
  });

  it('retries from where it failed without sending the bytes again', async () => {
    const finalize = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(undefined);
    const s = setup({ finalize });
    await expect(s.run()).rejects.toThrow('network');
    await s.run();
    expect(s.deps.begin).toHaveBeenCalledTimes(1);
    expect(s.deps.transfer).toHaveBeenCalledTimes(1);
    expect(s.last()).toEqual({ status: 'done' });
  });

  it('throws UploadCancelled at the next step once cancelled', async () => {
    const s = setup({
      checksum: vi.fn(async () => {
        s.job.cancelled = true;
        return 'sum';
      }),
    });
    await expect(s.run()).rejects.toBeInstanceOf(UploadCancelled);
    expect(s.deps.begin).not.toHaveBeenCalled();
  });
});
