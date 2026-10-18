import { useEffect, useState } from 'react';

export type Viewport = { width: number; height: number; reducedMotion: boolean };

const read = (): Viewport => ({
  width: window.innerWidth,
  height: window.innerHeight,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
});

/** Viewport size and the reduced-motion flag, re-read on resize. */
export function useViewport(): Viewport {
  const [viewport, setViewport] = useState(read);
  useEffect(() => {
    const onResize = () => setViewport(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return viewport;
}
