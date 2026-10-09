import type { ResolvedProject } from '../../content/snapshot/build-snapshot';

/** The image a project shows on a card: its cover, else its hero, else none. */
export const projectCoverSrc = (p: ResolvedProject): string | null => p.cover?.asset_path ?? p.hero?.asset_path ?? null;
