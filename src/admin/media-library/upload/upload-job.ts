import { MediaError, type MediaErrorCode } from '../data/media-error';
import type { UploadFacts } from '../data/media-rpc';
import type { ConflictMode, UploadTicket } from '../data/media-types';
import type { FileFacts } from './file-facts';
import { UploadCancelled, type TransferHandle } from './tus-upload';
import { uploadProblem } from './upload-rules';

export type UploadStatus =
  | 'queued'
  | 'checking'
  | 'duplicate'
  | 'conflict'
  | 'uploading'
  | 'paused'
  | 'finishing'
  | 'done'
  | 'skipped'
  | 'failed'
  | 'cancelled';

/** One row of the upload queue, as the panel shows it. */
export type UploadItem = {
  id: string;
  name: string;
  size: number;
  parentId: string | null;
  dirs: string[];
  status: UploadStatus;
  progress: number;
  error: MediaErrorCode | null;
  duplicateOf: string | null;
  conflict: ConflictMode | null;
  allowDuplicate: boolean;
};

type Ticket = Exclude<UploadTicket, { skipped: true }>;

/** What a job keeps between runs, so Retry starts where it failed and never uploads twice. */
export type JobState = {
  file: Blob;
  mime: string;
  cancelled: boolean;
  checksum?: string;
  ticket?: Ticket;
  transferred?: boolean;
  handle?: TransferHandle;
};

export type JobDeps = {
  checksum: (file: Blob) => Promise<string>;
  /** Name of a live file with the same bytes, if any. */
  findDuplicate: (checksum: string) => Promise<string | null>;
  resolveFolder: (parentId: string | null, dirs: string[]) => Promise<string | null>;
  begin: (
    file: { folderId: string | null; name: string; mime: string; size: number },
    conflict: ConflictMode | null,
  ) => Promise<UploadTicket>;
  transfer: (file: Blob, path: string, mime: string, onProgress: (fraction: number) => void) => TransferHandle;
  facts: (file: Blob, mime: string) => Promise<FileFacts>;
  putThumbnail: (path: string, thumbnail: Blob) => Promise<void>;
  finalize: (facts: UploadFacts) => Promise<void>;
};

/**
 * Check, reserve, send, describe, confirm. Stops (without throwing) where the owner must choose:
 * a duplicate or a name clash. Throws UploadCancelled once the job is cancelled.
 */
export async function runUploadJob(
  item: UploadItem,
  job: JobState,
  deps: JobDeps,
  report: (patch: Partial<UploadItem>) => void,
): Promise<void> {
  const live = () => {
    if (job.cancelled) throw new UploadCancelled();
  };
  const problem = uploadProblem(job.mime, item.size);
  if (problem) return report({ status: 'failed', error: problem });

  report({ status: 'checking', error: null });
  job.checksum ??= await deps.checksum(job.file);
  live();
  if (!job.ticket && !item.allowDuplicate) {
    const duplicateOf = await deps.findDuplicate(job.checksum);
    if (duplicateOf) return report({ status: 'duplicate', duplicateOf });
  }

  if (!job.ticket) {
    const folderId = await deps.resolveFolder(item.parentId, item.dirs);
    live();
    let ticket: UploadTicket;
    try {
      ticket = await deps.begin({ folderId, name: item.name, mime: job.mime, size: item.size }, item.conflict);
    } catch (error) {
      if (error instanceof MediaError && error.code === 'name_conflict') return report({ status: 'conflict' });
      throw error;
    }
    if ('skipped' in ticket) return report({ status: 'skipped' });
    job.ticket = ticket;
    if (ticket.name && ticket.name !== item.name) report({ name: ticket.name });
    live();
  }
  const ticket = job.ticket;

  if (!job.transferred) {
    report({ status: 'uploading', progress: 0 });
    job.handle = deps.transfer(job.file, ticket.storage_path, job.mime, (progress) => report({ progress }));
    await job.handle.done;
    job.transferred = true;
  }

  report({ status: 'finishing', progress: 1 });
  const facts = await deps.facts(job.file, job.mime);
  const thumbnailPath = facts.thumbnail ? `portfolio/assets/${ticket.asset_id}/thumb.webp` : null;
  if (facts.thumbnail && thumbnailPath) await deps.putThumbnail(thumbnailPath, facts.thumbnail);
  await deps.finalize({
    assetId: ticket.asset_id,
    version: ticket.version,
    storagePath: ticket.storage_path,
    mime: job.mime,
    size: item.size,
    checksum: job.checksum,
    width: facts.width,
    height: facts.height,
    thumbnailPath,
  });
  report({ status: 'done' });
}
