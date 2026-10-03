import type { StageContext } from '../stage-context';

export function clearStackRoot(ctx: StageContext): void {
  while (ctx.root.children.length > 0) {
    ctx.root.remove(ctx.root.children[0]!);
  }
  ctx.tracker.release();
}