import { writeStoredMode } from './mode-storage';

/** Remembers plain mode and reloads the page as its plain version. */
export function redirectToPlainMode(): void {
  writeStoredMode('plain');
  const url = new URL(window.location.href);
  url.searchParams.set('plain', '');
  window.location.replace(url.toString());
}
