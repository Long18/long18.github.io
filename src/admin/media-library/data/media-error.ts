export type MediaErrorCode =
  | 'not_owner'
  | 'name_conflict'
  | 'name_taken'
  | 'bad_name'
  | 'move_into_self'
  | 'folder_missing'
  | 'type_not_allowed'
  | 'too_large'
  | 'object_missing'
  | 'not_found'
  | 'not_duplicate'
  | 'in_repo'
  | 'in_use'
  | 'bad_version'
  | 'bad_password'
  | 'bad_expiry'
  | 'unknown';

const CODES = new Set<MediaErrorCode>([
  'not_owner',
  'name_conflict',
  'name_taken',
  'bad_name',
  'move_into_self',
  'folder_missing',
  'type_not_allowed',
  'too_large',
  'object_missing',
  'not_found',
  'not_duplicate',
  'in_repo',
  'in_use',
  'bad_version',
  'bad_password',
  'bad_expiry',
]);

/** Thrown by the data layer; `code` is the token the media functions raise, `detail` the clashing name. */
export class MediaError extends Error {
  constructor(
    readonly code: MediaErrorCode,
    readonly detail: string | null,
    message: string,
  ) {
    super(message);
    this.name = 'MediaError';
  }
}

export function toMediaError(error: { message?: string; details?: string | null } | null | undefined): MediaError {
  const message = error?.message ?? 'unknown';
  const code = CODES.has(message as MediaErrorCode) ? (message as MediaErrorCode) : 'unknown';
  return new MediaError(code, error?.details || null, message);
}
