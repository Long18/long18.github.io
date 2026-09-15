export type PublishUiState =
  | { kind: 'idle' }
  | { kind: 'pending' }
  | { kind: 'done'; requestedAt: string }
  | { kind: 'error'; message: string };

export function formatRequestedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

type InvokeError = {
  message?: string;
  context?: { status?: number };
  status?: number;
};

export function publishErrorMessage(error: InvokeError | null, ownerOnly: string): string {
  if (!error) return 'Could not request a build.';
  const status = error.context?.status ?? error.status;
  if (status === 403) return ownerOnly;
  return error.message?.trim() || 'Could not request a build.';
}

export function nextPublishStateFromInvoke(
  error: InvokeError | null,
  data: { requestedAt?: string } | null,
  ownerOnly: string,
): PublishUiState {
  if (error) {
    return { kind: 'error', message: publishErrorMessage(error, ownerOnly) };
  }
  const requestedAt = data?.requestedAt;
  if (!requestedAt) {
    return { kind: 'error', message: 'Could not request a build.' };
  }
  return { kind: 'done', requestedAt };
}