type ExplorePicker = (ndcX: number, ndcY: number) => string | null;

let picker: ExplorePicker | null = null;

export function setExplorePicker(fn: ExplorePicker | null): void {
  picker = fn;
}

export function pickExplorePin(ndcX: number, ndcY: number): string | null {
  return picker?.(ndcX, ndcY) ?? null;
}