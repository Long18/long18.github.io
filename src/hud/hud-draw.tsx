export function HudDraw() {
  return (
    <div className="draw-demo" aria-hidden="true">
      <div className="draw-demo__ring" />
      <div className="draw-demo__handle" />
      <svg className="draw-demo__trail" viewBox="0 0 100 100" aria-hidden="true">
        <path className="draw-demo__path" d="" fill="none" />
      </svg>
    </div>
  );
}
