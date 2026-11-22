import { useRef } from 'react';

import { revealLines, useReveal } from '../motion';

/** A beat's words rise line by line through a mask when the beat mounts; the exit is the beat's own fade. */
export function BeatText({ text, lines = true }: { text: string; lines?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // Zero's centred lines reveal with a CSS wipe instead; the line masks would clip their glow into boxes.
  useReveal(ref, (el) => (lines ? revealLines(el, { stagger: 0.1 }) : () => {}), [text, lines]);
  return <span ref={ref}>{text}</span>;
}
