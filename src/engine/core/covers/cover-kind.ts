export type CoverKind = 'paper' | 'shatter' | 'tunnel' | 'cut';

export type CoverSpec = {
  swapAt: number;
  needsOutgoingFrame: boolean;
};

export const COVER_SPECS: Record<CoverKind, CoverSpec> = {
  paper: { swapAt: 0.5, needsOutgoingFrame: false },
  shatter: { swapAt: 0.3, needsOutgoingFrame: false },
  tunnel: { swapAt: 0.75, needsOutgoingFrame: false },
  cut: { swapAt: 0, needsOutgoingFrame: false },
};

export function coverSpec(kind: CoverKind): CoverSpec {
  return COVER_SPECS[kind];
}

export function defaultCover(stageIndex: number): CoverKind {
  switch (stageIndex) {
    case 1:
      return 'paper';
    case 2:
      return 'shatter';
    case 3:
      return 'tunnel';
    case 4:
      return 'cut';
    default:
      return 'paper';
  }
}

/** The cover core plays when leaving segment `index`; the one place that decides it. */
export function coverLeaving(segments: readonly { cover?: string | null }[], index: number): CoverKind {
  return (segments[index]?.cover as CoverKind | null | undefined) ?? defaultCover(index);
}
