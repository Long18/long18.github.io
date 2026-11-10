import type { Suit } from './works-floor-math';

// Drawn as shapes, not glyphs: a glyph would depend on whichever font the visitor's system falls back to.
const SHAPES: Record<Suit, string> = {
  heart: 'M12 21s-7.5-4.6-9.2-9.2C1.6 8.4 3.6 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.4 3.4 4.2 6.8C19.5 16.4 12 21 12 21z',
  diamond: 'M12 2.5l7 9.5-7 9.5-7-9.5z',
  spade: 'M12 2C9 6.5 3.5 9 3.5 13.5a4.5 4.5 0 0 0 7.6 3.2C11 19 10.5 20.5 9 22h6c-1.5-1.5-2-3-2.1-5.3a4.5 4.5 0 0 0 7.6-3.2C20.5 9 15 6.5 12 2z',
  club: 'M12 2.5a4.3 4.3 0 0 0-3.6 6.6 4.5 4.5 0 1 0 2.6 7.9c-.1 2.1-.8 3.9-2.600 5h7.200c-1.800-1.100-2.500-2.900-2.600-5a4.500 4.500 0 1 0 2.600-7.900A4.300 4.300 0 0 0 12 2.500z',
};

/** One playing-card suit, in the colour of the text around it. */
export function SuitMark({ suit }: { suit: Suit }) {
  return (
    <svg className="suit" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={SHAPES[suit]} fill="currentColor" />
    </svg>
  );
}
