/** The public side of share links (D79): one call to the media Edge Function `/share`, no Supabase client. */

export type SharedFile = {
  name: string;
  /** Folder path inside a shared folder, ending in "/"; empty for its top level and for a single file. */
  path: string;
  key: string;
  mime: string | null;
  size: number | null;
  width: number | null;
  height: number | null;
};

export type ShareAnswer =
  | { status: 'ok'; name: string; kind: 'file' | 'folder'; allow_download: boolean; expires_at: string | null; files: SharedFile[] }
  | { status: 'password' | 'wrong_password' | 'rate_limited' | 'not_found' | 'expired' | 'error' };

const base = () => (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

const KNOWN = new Set(['ok', 'password', 'wrong_password', 'rate_limited', 'not_found', 'expired']);

export async function openShare(token: string, password: string | null, fetcher: typeof fetch = fetch): Promise<ShareAnswer> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (anon) headers.apikey = anon;
  try {
    const response = await fetcher(`${base()}/functions/v1/media/share`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ token, password }),
    });
    const body = (await response.json()) as { status?: string };
    return KNOWN.has(body.status ?? '') ? (body as ShareAnswer) : { status: 'error' };
  } catch {
    return { status: 'error' };
  }
}

/** The public address of a bucket key; `download` asks Storage to send it as an attachment with that name. */
export function sharedFileUrl(key: string, download?: string): string {
  const url = `${base()}/storage/v1/object/public/media/${key.split('/').map(encodeURIComponent).join('/')}`;
  return download ? `${url}?download=${encodeURIComponent(download)}` : url;
}
