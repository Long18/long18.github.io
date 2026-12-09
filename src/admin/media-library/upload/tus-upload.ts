import type { SupabaseClient } from '@supabase/supabase-js';
import { Upload } from 'tus-js-client';

/** Supabase requires 6 MB chunks for resumable uploads. */
const CHUNK = 6 * 1024 * 1024;

export class UploadCancelled extends Error {
  constructor() {
    super('cancelled');
    this.name = 'UploadCancelled';
  }
}

export type TransferHandle = {
  done: Promise<void>;
  pause: () => void;
  resume: () => void;
  cancel: () => Promise<void>;
};

/** Resumable upload of one object under the owner's session (Storage checks the insert policy). */
export function startTransfer(
  client: SupabaseClient,
  endpoint: string,
  target: { file: Blob; path: string; mime: string },
  onProgress: (fraction: number) => void,
): TransferHandle {
  let fail: (error: unknown) => void = () => {};
  let upload!: Upload;
  const done = new Promise<void>((resolve, reject) => {
    fail = reject;
    upload = new Upload(target.file, {
      endpoint,
      chunkSize: CHUNK,
      retryDelays: [0, 1000, 3000, 5000, 10000],
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      headers: { 'x-upsert': 'false' },
      metadata: { bucketName: 'media', objectName: target.path, contentType: target.mime, cacheControl: '3600' },
      // Read the token on every request: a long upload can outlive the access token.
      onBeforeRequest: async (req) => {
        const { data } = await client.auth.getSession();
        req.setHeader('authorization', `Bearer ${data.session?.access_token ?? ''}`);
      },
      onProgress: (sent, total) => onProgress(total ? sent / total : 0),
      onSuccess: () => resolve(),
      onError: reject,
    });
  });
  upload.start();
  return {
    done,
    pause: () => void upload.abort(false),
    resume: () => upload.start(),
    cancel: async () => {
      await upload.abort(true).catch(() => {});
      fail(new UploadCancelled());
    },
  };
}
