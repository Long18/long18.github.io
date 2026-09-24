const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchstart'] as const;

export const attachAudioUnlock = (target: EventTarget, graph: { unlock: () => void }): (() => void) => {
  let armed = true;
  const onGesture = () => {
    if (!armed) return;
    armed = false;
    graph.unlock();
    detach();
  };
  const detach = () => {
    for (const type of UNLOCK_EVENTS) target.removeEventListener(type, onGesture);
  };
  for (const type of UNLOCK_EVENTS) target.addEventListener(type, onGesture, { passive: true });
  return detach;
};