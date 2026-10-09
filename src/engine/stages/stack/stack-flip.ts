/** Pure toggle: returns a new set with `id` flipped. */
export function toggleFlip(flipped: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(flipped);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** Flipped coins that actually render. */
export function flippedCount(flipped: ReadonlySet<string>, ids: readonly string[]): number {
  return ids.filter((id) => flipped.has(id)).length;
}
