/** Motion utilities - pure functions, no DOM deps in core logic. */

/** True when the visitor asked for less motion; helpers then jump to the end state. */
export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}