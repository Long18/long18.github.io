import { useRef } from 'react';
import { prefersReducedMotion, revealLines, scrambleTo, useReveal } from '../motion';

type LoaderWordProps = { text: string; unit: string; open: boolean };

/** The loader's big word scrambles in; the unit line rises through a mask. Both replay when the curtain starts to lift. */
export function LoaderWord({ text, unit, open }: LoaderWordProps) {
  const word = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useReveal(
    word,
    (el) => {
      if (!prefersReducedMotion()) el.textContent = '';
      return scrambleTo(el, text, { duration: open ? 0.6 : 1.1, chars: '▓▒░#/\\<>' });
    },
    [text, open],
  );
  useReveal(line, (el) => revealLines(el, { delay: 0.2 }), [unit]);

  return (
    <>
      <span key={text} ref={word} className="loader__word" aria-hidden="true">
        {text}
      </span>
      <span ref={line} className="loader__unit">
        {unit}
      </span>
    </>
  );
}
