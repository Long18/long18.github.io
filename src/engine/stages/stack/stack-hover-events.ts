export const STACK_HOVER_EVENT = 'portfolio:stack-hover';

export type StackHoverDetail = { skillId: string | null };

export function emitStackHover(skillId: string | null): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(STACK_HOVER_EVENT, { detail: { skillId } }));
}

export function onStackHover(handler: (skillId: string | null) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const fn = (event: Event) => {
    const detail = (event as CustomEvent<StackHoverDetail>).detail;
    handler(detail?.skillId ?? null);
  };
  window.addEventListener(STACK_HOVER_EVENT, fn);
  return () => window.removeEventListener(STACK_HOVER_EVENT, fn);
}