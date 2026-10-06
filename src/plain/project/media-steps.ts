import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';

/** What the viewer shows for a frame; mirrors Port's image, gif, video and video-controls. */
export type ViewKind = 'image' | 'gif' | 'video' | 'video-controls';

export const wrapIndex = (index: number, length: number) => ((index % length) + length) % length;

/** Two-digit "01 / 06" counter used by the viewer. */
export const viewerCount = (at: number, length: number) =>
  `${String(at + 1).padStart(2, '0')} / ${String(length).padStart(2, '0')}`;

/** An embed URL that a <video> can play; anything else (a hosted player) goes in an iframe. */
export const isVideoFile = (url: string) => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url);

export function viewKind(media: ResolvedProjectMedia): ViewKind | null {
  if (media.kind === 'image') return 'image';
  if (media.kind === 'animation') return 'gif';
  if (media.kind === 'video') return media.playback === 'controls' ? 'video-controls' : 'video';
  return media.asset_path && isVideoFile(media.asset_path) ? 'video-controls' : null;
}

/** Index of the slide whose centre is nearest the track's centre. */
export function nearestSlide(slides: { left: number; width: number }[], scrollLeft: number, trackWidth: number) {
  const middle = scrollLeft + trackWidth / 2;
  const distance = (n: number) => Math.abs(slides[n].left + slides[n].width / 2 - middle);
  return slides.reduce((best, _, n) => (distance(n) < distance(best) ? n : best), 0);
}

/** Reduced motion only. Port's drift, arrival and next-project flight ignore data saver. */
export function reducedMotion(): boolean {
  return typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Reduced motion or data saver: nothing starts by itself. */
export function motionAllowed(): boolean {
  if (reducedMotion()) return false;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !saveData;
}

/** Gallery drift factors (Port galleries.md §3). */
export const DRIFT_SPEEDS: Record<string, number> = { still: 0, slow: 0.05, medium: 0.1, fast: 0.18, counter: -0.06 };

const NAMED_SPEEDS = ['still', 'slow', 'medium', 'fast', 'counter'] as const;
type NamedSpeed = (typeof NAMED_SPEEDS)[number];

function asNamedSpeed(value: string): NamedSpeed {
  return (NAMED_SPEEDS as readonly string[]).includes(value) ? (value as NamedSpeed) : 'still';
}

/**
 * `auto` takes the arrangement preset.
 * Collage: counter, fast, then slow. Row alternates slow/fast. Columns alternate slow/medium.
 */
export function galleryFigureSpeed(
  arrangement: string,
  index: number,
  speed: string,
  motion: string | null,
): NamedSpeed {
  if (motion === 'none') return 'still';
  if (speed !== 'auto') return asNamedSpeed(speed);
  if (arrangement === 'single') return 'slow';
  if (arrangement === 'collage') return (['counter', 'fast', 'slow'] as const)[index] ?? 'slow';
  if (arrangement === 'row') return index % 2 === 0 ? 'slow' : 'fast';
  if (arrangement === 'columns') return index % 2 === 0 ? 'slow' : 'medium';
  return 'still';
}

/** Drift offset in px: −(centre − viewport centre) × factor, softened on narrow screens. */
export const driftOffset = (distance: number, speed: string | undefined, narrow: boolean) =>
  -distance * (DRIFT_SPEEDS[speed ?? ''] ?? 0) * (narrow ? 0.4 : 1);

export type GalleryArrangement = 'collage' | 'row' | 'columns' | 'single';

export type GalleryMoment = { arrangement: GalleryArrangement; count: number };

const FITS: Record<string, (count: number) => boolean> = {
  collage: (count) => count === 2 || count === 3,
  row: (count) => count === 3 || count === 4,
  columns: (count) => count >= 4 && count <= 6,
};

/** A long run cycles like the Port project pages: collage, a lone wide image, row, columns, a lone wide image. */
const CYCLE: GalleryMoment[] = [
  { arrangement: 'collage', count: 3 },
  { arrangement: 'single', count: 1 },
  { arrangement: 'row', count: 4 },
  { arrangement: 'columns', count: 6 },
  { arrangement: 'single', count: 1 },
];

function tail(count: number): GalleryMoment {
  if (count >= 5) return { arrangement: 'columns', count };
  if (count === 4) return { arrangement: 'row', count };
  if (count >= 2) return { arrangement: 'collage', count };
  return { arrangement: 'single', count };
}

/**
 * One gallery is a sequence of moments, as on the Port project pages. A fitting arrangement is kept.
 * No sideways strip: a stored `carousel` is laid out like `auto`.
 */
export function galleryMoments(count: number, arrangement: string | null): GalleryMoment[] {
  if (count < 1) return [];
  if (arrangement && FITS[arrangement]?.(count)) return [{ arrangement: arrangement as GalleryArrangement, count }];
  const moments: GalleryMoment[] = [];
  let n = count;
  for (let step = 0; n > 6; step += 1) {
    const moment = CYCLE[step % CYCLE.length];
    moments.push(moment);
    n -= moment.count;
  }
  if (n > 0) moments.push(tail(n));
  return moments;
}

export type FigureShape = { bleed: boolean; tall: boolean; aspect: string | undefined };

const LANDSCAPE = 1.2;
const WIDEST = 21 / 9;
const NARROWEST = 4 / 3;

/**
 * Frame for a figure. A landscape image keeps its own shape (4:3 to 21:9) instead of a fixed crop.
 * Only a landscape image bleeds; a lone tall one stands centred at its own shape. In a gallery a tall
 * image keeps the gallery frame, as in Port.
 */
export function figureShape(
  width: number | null | undefined,
  height: number | null | undefined,
  { block, drifts }: { block: boolean; drifts: boolean },
): FigureShape {
  if (!width || !height) return { bleed: block && drifts, tall: false, aspect: undefined };
  const ratio = width / height;
  if (ratio >= LANDSCAPE) {
    const aspect = ratio > WIDEST ? '21 / 9' : ratio < NARROWEST ? '4 / 3' : `${width} / ${height}`;
    return { bleed: block && drifts, tall: false, aspect };
  }
  if (block && ratio < 1 / LANDSCAPE) return { bleed: false, tall: true, aspect: `${width} / ${height}` };
  return { bleed: false, tall: false, aspect: undefined };
}
