import type { CSSProperties } from 'react';

/**
 * A tall picture folded into 2 or 3 panels, like a leaflet. The first panel faces out; each next one hangs off the
 * right edge of the one before and swings open from behind it. Every panel shows its own slice of the same picture.
 */
export function Leaflet({ src, alt, panels, open }: { src: string; alt: string; panels: 2 | 3; open: boolean }) {
  return (
    <div className={open ? 'fold is-open' : 'fold'} data-panels={panels} style={{ '--panels': panels } as CSSProperties}>
      <FoldPanel src={src} alt={alt} index={0} panels={panels} />
    </div>
  );
}

function FoldPanel({ src, alt, index, panels }: { src: string; alt: string; index: number; panels: number }) {
  return (
    <div className="fold__panel" data-index={index}>
      <div className="fold__face fold__face--front">
        <img
          className="fold__img"
          src={src}
          alt={index === 0 ? alt : ''}
          style={{ '--slice': index } as CSSProperties}
          loading="eager"
          decoding="async"
          draggable={false}
        />
      </div>
      <div className="fold__face fold__face--back" aria-hidden="true" />
      {index < panels - 1 ? <FoldPanel src={src} alt={alt} index={index + 1} panels={panels} /> : null}
    </div>
  );
}
