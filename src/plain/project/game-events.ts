/** What the game page (public/Games/shell.js) reports to the project page's player. */
export type GameEvent = { type: 'progress'; value: number } | { type: 'ready' } | { type: 'error' } | { type: 'close' };

/** Reads one `message` event's data; anything that is not from the game shell is null. */
export function readGameEvent(data: unknown): GameEvent | null {
  if (!data || typeof data !== 'object') return null;
  const { source, type, value } = data as { source?: unknown; type?: unknown; value?: unknown };
  if (source !== 'long18-game') return null;
  if (type === 'ready' || type === 'error' || type === 'close') return { type };
  if (type === 'progress' && typeof value === 'number' && Number.isFinite(value)) {
    return { type, value: Math.min(1, Math.max(0, value)) };
  }
  return null;
}

/** The game page inside the player: embedded (no loader of its own) and in the page's language. */
export function embedUrl(play: string, locale: 'en' | 'vi'): string {
  return `${play}${play.includes('?') ? '&' : '?'}embed=1&lang=${locale}`;
}
