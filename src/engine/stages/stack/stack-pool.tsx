/** Ink-drawn basin; landed coins sit in front of it. */
export function StackPool({ children }: { children: React.ReactNode }) {
  return (
    <div className="stack__pool" data-actor-anchor="pool">
      <svg className="stack__basin" viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M6 14 C6 8 392 8 394 14 L378 100 C374 122 340 126 300 126 L100 126 C60 126 26 122 22 100 Z"
          fill="var(--color-paper, #fff8e7)"
          stroke="var(--color-ink)"
          strokeWidth="4"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path d="M30 34 Q60 24 90 34 T150 34 T210 34 T270 34 T330 34 T370 34" fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {children}
    </div>
  );
}
