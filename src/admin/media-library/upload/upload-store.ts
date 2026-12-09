import type { SupabaseClient } from '@supabase/supabase-js';
import { create } from 'zustand';

import { MediaError } from '../data/media-error';
import { uploadCancel } from '../data/media-rpc';
import type { ConflictMode } from '../data/media-types';
import { discardUpload, uploadDeps } from './upload-deps';
import type { PickedFile } from './upload-entries';
import { runUploadJob, type JobDeps, type JobState, type UploadItem } from './upload-job';
import { UploadCancelled } from './tus-upload';
import { uploadMime } from './upload-rules';

const PARALLEL = 3;
const RUNNING = new Set(['checking', 'uploading', 'finishing']);
const FINISHED = new Set(['done', 'skipped', 'cancelled']);

type UploadState = { items: UploadItem[] };

/** The upload queue. Module state, so uploads go on while the owner works in another admin section. */
export const useUploadStore = create<UploadState>(() => ({ items: [] }));

const jobs = new Map<string, { job: JobState; deps: JobDeps; client: SupabaseClient }>();
const doneListeners = new Set<() => void>();
let doneTimer: ReturnType<typeof setTimeout> | undefined;
let nextId = 0;

function patch(id: string, change: Partial<UploadItem>) {
  useUploadStore.setState((s) => ({ items: s.items.map((it) => (it.id === id ? { ...it, ...change } : it)) }));
  if (change.status === 'done') {
    // One library reload for a burst of finished files.
    clearTimeout(doneTimer);
    doneTimer = setTimeout(() => doneListeners.forEach((fn) => fn()), 400);
  }
}

const item = (id: string) => useUploadStore.getState().items.find((it) => it.id === id);

async function discard(id: string) {
  const entry = jobs.get(id);
  const ticket = entry?.job.ticket;
  if (entry && ticket) await discardUpload(entry.client, ticket, uploadCancel).catch(() => {});
  patch(id, { status: 'cancelled', progress: 0 });
}

function pump() {
  const items = useUploadStore.getState().items;
  let free = PARALLEL - items.filter((it) => RUNNING.has(it.status)).length;
  for (const next of items) {
    if (free <= 0) break;
    if (next.status !== 'queued') continue;
    free -= 1;
    const entry = jobs.get(next.id)!;
    patch(next.id, { status: 'checking' });
    runUploadJob(next, entry.job, entry.deps, (change) => patch(next.id, change))
      .catch(async (error: unknown) => {
        if (error instanceof UploadCancelled || entry.job.cancelled) return discard(next.id);
        patch(next.id, { status: 'failed', error: error instanceof MediaError ? error.code : 'unknown' });
      })
      .finally(pump);
  }
}

/** Queue files into a folder; dropped sub-folders are found or made under it. */
export function enqueueUploads(client: SupabaseClient, picked: PickedFile[], parentId: string | null) {
  const endpoint = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/upload/resumable`;
  const deps = uploadDeps(client, endpoint);
  const added = picked.map(({ file, dirs }): UploadItem => {
    const id = `up-${++nextId}`;
    jobs.set(id, { job: { file, mime: uploadMime(file), cancelled: false }, deps, client });
    return {
      id,
      name: file.name,
      size: file.size,
      parentId,
      dirs,
      status: 'queued',
      progress: 0,
      error: null,
      duplicateOf: null,
      conflict: null,
      allowDuplicate: false,
    };
  });
  useUploadStore.setState((s) => ({ items: [...s.items, ...added] }));
  pump();
}

export type UploadChoice = 'upload_anyway' | 'skip' | ConflictMode;

/** The owner's answer to a duplicate or a name clash. */
export function decideUpload(id: string, choice: UploadChoice) {
  if (choice === 'skip') return patch(id, { status: 'skipped' });
  if (choice === 'upload_anyway') patch(id, { status: 'queued', allowDuplicate: true });
  else patch(id, { status: 'queued', conflict: choice });
  pump();
}

export function decideAllConflicts(choice: ConflictMode) {
  for (const it of useUploadStore.getState().items) if (it.status === 'conflict') decideUpload(it.id, choice);
}

export function pauseUpload(id: string) {
  if (item(id)?.status !== 'uploading') return;
  jobs.get(id)?.job.handle?.pause();
  patch(id, { status: 'paused' });
  pump();
}

export function resumeUpload(id: string) {
  if (item(id)?.status !== 'paused') return;
  jobs.get(id)?.job.handle?.resume();
  patch(id, { status: 'uploading' });
}

export function cancelUpload(id: string) {
  const entry = jobs.get(id);
  const status = item(id)?.status;
  if (!entry || !status || FINISHED.has(status) || status === 'finishing') return;
  entry.job.cancelled = true;
  if (status === 'uploading' || status === 'paused') void entry.job.handle?.cancel();
  else if (status !== 'checking') void discard(id);
  // A checking job stops at its next step and lands in discard through pump's catch.
}

export function retryUpload(id: string) {
  if (item(id)?.status !== 'failed') return;
  patch(id, { status: 'queued', error: null });
  pump();
}

export function clearFinishedUploads() {
  const keep = useUploadStore.getState().items.filter((it) => !FINISHED.has(it.status));
  for (const it of useUploadStore.getState().items) if (FINISHED.has(it.status)) jobs.delete(it.id);
  useUploadStore.setState({ items: keep });
}

/** Called (debounced) when files finish, so the open library can reload. */
export function onUploadsDone(listener: () => void): () => void {
  doneListeners.add(listener);
  return () => {
    doneListeners.delete(listener);
  };
}
