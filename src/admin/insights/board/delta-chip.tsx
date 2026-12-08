import type { Delta } from './board-logic';

/** A change with its sign in the text; yellow wash when it helps, red ink when it hurts. */
export function DeltaChip({ delta }: { delta: Delta }) {
  return (
    <span className="delta" data-good={delta.good === null ? undefined : String(delta.good)}>
      {delta.text}
    </span>
  );
}
