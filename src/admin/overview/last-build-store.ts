const KEY = 'portfolio.admin:last-build-requested-at';

export function readLastBuildRequest(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function writeLastBuildRequest(iso: string): void {
  try {
    localStorage.setItem(KEY, iso);
  } catch {
    /* quota or private mode */
  }
}