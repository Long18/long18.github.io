import type { StageRef } from '../../../content/stage-copy';
import type { StagePalette } from '../stage-context';

export type ShippedViewData = {
  featuredRefs?: StageRef[];
};

const DEFAULT_PANE_COLORS = ['#3d4f6f', '#4a6b7c', '#5c4a7a'];

export function paneColorsFromShippedData(
  data: ShippedViewData | undefined,
  palette: StagePalette,
): string[] {
  if (!data?.featuredRefs?.length) return DEFAULT_PANE_COLORS;
  return data.featuredRefs.map((_, i) =>
    [palette.inkRaised, palette.signal, palette.accent][i] ?? palette.inkRaised,
  );
}