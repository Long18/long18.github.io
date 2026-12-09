export type Selection = { ids: Set<string>; anchor: string | null };

export const emptySelection: Selection = { ids: new Set(), anchor: null };

/** File-manager selection: click picks one, Cmd/Ctrl toggles, Shift extends from the anchor in shown order. */
export function selectWithPointer(
  current: Selection,
  order: string[],
  id: string,
  modifiers: { shift: boolean; toggle: boolean },
): Selection {
  if (modifiers.shift && current.anchor && order.includes(current.anchor)) {
    const from = order.indexOf(current.anchor);
    const to = order.indexOf(id);
    const range = order.slice(Math.min(from, to), Math.max(from, to) + 1);
    const ids = modifiers.toggle ? new Set([...current.ids, ...range]) : new Set(range);
    return { ids, anchor: current.anchor };
  }
  if (modifiers.toggle) {
    const ids = new Set(current.ids);
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    return { ids, anchor: id };
  }
  return { ids: new Set([id]), anchor: id };
}

export function selectAll(order: string[]): Selection {
  return { ids: new Set(order), anchor: order[0] ?? null };
}
