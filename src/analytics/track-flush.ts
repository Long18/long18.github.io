/** Retry a failed batch one event at a time so one bad name cannot block the rest. */
export async function sendWithSplitRetry<T>(
  events: T[],
  send: (batch: T[]) => Promise<void>,
): Promise<{ dropped: T[] }> {
  if (events.length === 0) return { dropped: [] };
  try {
    await send(events);
    return { dropped: [] };
  } catch {
    if (events.length === 1) return { dropped: events };
    const dropped: T[] = [];
    for (const event of events) {
      try {
        await send([event]);
      } catch {
        dropped.push(event);
      }
    }
    return { dropped };
  }
}