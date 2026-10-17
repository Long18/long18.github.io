import type { CSSProperties } from 'react';

import { InkCoin } from '../components/ink/ink-coin';
import { coinsShown } from './gate-meter';

const coinSize = 'clamp(2.5rem, 9vw, 4.5rem)';

const off: CSSProperties = {
  opacity: 0.18,
  filter: 'grayscale(1)',
  transform: 'scale(0.85)',
  transition:
    'opacity var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out), filter var(--duration-base) var(--ease-out)',
};

const on: CSSProperties = {
  opacity: 1,
  filter: 'none',
  transform: 'none',
  transition:
    'opacity var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out), filter var(--duration-base) var(--ease-out)',
};

export function LoaderCoins({ percent }: { percent: number }) {
  const shown = coinsShown(percent);
  return (
    <div className="loader__coins">
      {Array.from({ length: 5 }, (_, i) => (
        <InkCoin key={i} size={coinSize} style={i < shown ? on : off} />
      ))}
    </div>
  );
}