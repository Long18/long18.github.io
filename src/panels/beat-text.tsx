import { useRef } from 'react';

import { revealLines, useReveal } from '../motion';

/** A beat's words rise line by line through a mask when the beat mounts; the exit is the beat's own fade. */
export function BeatText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useReveal(ref, (el) => revealLines(el, { stagger: 0.1 }), [text]);
  return <span ref={ref}>{text}</span>;
}
