type Axis = { x: number; y: number };

/** Normalised pointer position (-1..1) with an eased copy for the camera rig. */
export function trackPointer() {
  const target: Axis = { x: 0, y: 0 };
  const ease: Axis = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return { target, ease, stop: () => window.removeEventListener('pointermove', onMove) };
}
