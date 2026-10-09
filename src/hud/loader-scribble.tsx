const SCRIBBLE = 'M-5 8 L105 14 L-5 24 L105 32 L-5 42 L105 50 L-5 60 L105 68 L-5 78 L105 86 L-5 94 L105 100';

/** One path, drawn by CSS through dash offset, wobbled by the shared ink filter. */
export function LoaderScribble() {
  return (
    <svg className="loader__scribble" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={SCRIBBLE} pathLength="1" />
    </svg>
  );
}
