const ANONYMOUS_ID_KEY = 'portfolio.journey.anonymous-id'
const SESSION_ID_KEY = 'portfolio.journey.session-id'

export function getAnonymousId(storage: Storage): string | null {
  try {
    return storage.getItem(ANONYMOUS_ID_KEY)
  } catch {
    return null
  }
}

export function setAnonymousId(storage: Storage, id: string): void {
  try {
    storage.setItem(ANONYMOUS_ID_KEY, id)
  } catch {
    // ignore
  }
}

export function getSessionId(storage: Storage): string | null {
  try {
    return storage.getItem(SESSION_ID_KEY)
  } catch {
    return null
  }
}

export function setSessionId(storage: Storage, id: string): void {
  try {
    storage.setItem(SESSION_ID_KEY, id)
  } catch {
    // ignore
  }
}

export function clearJourneyStorage(localStorage: Storage, sessionStorage: Storage): void {
  try {
    localStorage.removeItem(ANONYMOUS_ID_KEY)
  } catch {
    // ignore
  }
  try {
    sessionStorage.removeItem(SESSION_ID_KEY)
  } catch {
    // ignore
  }
}