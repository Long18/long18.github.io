const KEY = 'portfolio.signin:v1';
/** An email link opened an hour later still counts as the sign-in this device started. */
const MAX_AGE_MS = 60 * 60 * 1000;

/** Notes that this device asked for a sign-in, so the session that comes back is reported once. */
export function markSignInStarted(): void {
  try {
    localStorage.setItem(KEY, String(Date.now()));
  } catch {
    // private mode: the sign-in still works, it is just not reported
  }
}

/** True once for a sign-in started here in the last hour; clears the mark. */
export function takeSignInMark(): boolean {
  try {
    const started = Number(localStorage.getItem(KEY));
    localStorage.removeItem(KEY);
    return started > 0 && Date.now() - started < MAX_AGE_MS;
  } catch {
    return false;
  }
}

export function clearSignInMark(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
