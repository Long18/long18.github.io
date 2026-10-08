import { stageCopy } from '../../content/stage-copy';
import type { StageContext, StageView } from './stage-view';

/** A stage that only names itself until its bead draws it. */
export function placeholderStage(id: string): StageView {
  // site_text has no `title` key per stage; `headline` is the stage's name.
  const Component = ({ ctx }: { ctx: StageContext }) => (
    <p className="ink-label">{stageCopy(ctx.snapshot, ctx.locale, id).headline}</p>
  );
  return { id, Component, vars: (t) => ({ '--t': t }) };
}
