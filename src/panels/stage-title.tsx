import { titleRect, titleTextWidth } from './beat-slots';
import { useViewport } from './use-viewport';
import type { StageView } from './stage-view-model';

/** Title corner: kicker and short title top-left, the stage's one counter beside them. */
export function StageTitle({ view }: { view: StageView }) {
  const { width } = useViewport();
  const rect = titleRect(width);
  const collapsed = view.kind === 'explore'; // the map owns the screen: the title is only the kicker
  return (
    <header className="stage-title" style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}>
      <div className="stage-title__text" style={{ maxWidth: titleTextWidth(width) }}>
        {collapsed ? null : <p className="stage-title__kicker ink-label">{view.kicker}</p>}
        <h1 className={collapsed ? 'stage-title__kicker ink-label' : 'stage-title__name'}>{view.title}</h1>
      </div>
      {view.counter ? (
        <p className="stage-title__counter ink-pill ink-label">
          {view.counter.label} <strong>{view.counter.value}</strong>
        </p>
      ) : null}
    </header>
  );
}
