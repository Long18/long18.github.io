/** Build-time info injected by Vite. */
export const currentBuildInfo = {
  version: import.meta.env.VITE_APP_VERSION ?? 'dev',
  channel: import.meta.env.VITE_APP_CHANNEL ?? 'local',
  commitSha: import.meta.env.VITE_COMMIT_SHA,
} as const