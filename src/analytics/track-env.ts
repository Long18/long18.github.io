export const importMetaEnv = import.meta.env;

export function trackingEndpoint(): string | null {
  const base = import.meta.env.VITE_SUPABASE_URL;
  if (!base || typeof base !== 'string' || !base.trim()) return null;
  return `${base.replace(/\/$/, '')}/functions/v1/track-client-event`;
}

export function buildMetaFields(): {
  environment: string;
  app_version: string;
  commit: string;
} {
  return {
    environment: import.meta.env.MODE,
    app_version:
      typeof import.meta.env.VITE_APP_VERSION === 'string'
        ? import.meta.env.VITE_APP_VERSION
        : '',
    commit:
      typeof import.meta.env.VITE_COMMIT_SHA === 'string'
        ? import.meta.env.VITE_COMMIT_SHA
        : '',
  };
}