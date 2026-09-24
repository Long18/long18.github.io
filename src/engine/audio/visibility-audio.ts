export const attachVisibilityAudio = (
  graph: { suspend: () => Promise<void>; resume: () => Promise<void> },
  doc: Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'> = document,
): (() => void) => {
  const onVisibility = () => {
    if (doc.hidden) void graph.suspend();
    else void graph.resume();
  };
  doc.addEventListener('visibilitychange', onVisibility);
  return () => doc.removeEventListener('visibilitychange', onVisibility);
};