import { useId, type CSSProperties, type ReactNode } from 'react';

type Props = {
  mark: ReactNode;
  /** A CSS length; the coin is square. */
  size: string;
  className?: string;
  style?: CSSProperties;
};

/** Thick ink-rimmed coin stamped with a mark; SVG twin of the 3D mesh (§14). Rim uses #ink-wobble when present. */
export function InkCoin({ mark, size, className, style }: Props) {
  const faceClip = useId().replace(/:/g, '');
  const cls = className ? `ink-coin ${className}` : 'ink-coin';
  return (
    <svg
      aria-hidden="true"
      className={cls}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <clipPath id={faceClip}>
          <circle cx="24" cy="24" r="15.5" />
        </clipPath>
      </defs>
      <circle cx="24" cy="24" r="18.5" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="1.25" />
      <circle cx="24" cy="24" r="14.5" fill="none" stroke="var(--color-ink)" strokeWidth="1" opacity="0.55" />
      <g filter="url(#ink-wobble)">
        <circle cx="24" cy="24" r="22.25" fill="none" stroke="var(--color-ink)" strokeWidth="3" />
        <circle cx="24.65" cy="24.65" r="21.5" fill="none" stroke="var(--color-ink)" strokeWidth="1.25" opacity="0.45" />
      </g>
      <g clipPath={`url(#${faceClip})`}>
        <foreignObject x="9" y="9" width="30" height="30">
          <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', color: 'var(--color-ink)' }}>{mark}</div>
        </foreignObject>
      </g>
    </svg>
  );
}