import type { ResolvedProject } from '../../content/snapshot/snapshot-types';

/** What every Works layout needs to draw one project. */
export type WorksItem = {
  project: ResolvedProject;
  number: string;
  href: string;
  category: string;
  categorySlug: string;
  year: string;
  role: string;
  tags: string[];
};

export type WorksText = { action: string; view: string; soon: string; roleLabel: string };

/** The tags under a card: category then engine, each once (a "Web" category with a "Web" engine is one tag, and one React key). */
export function worksTags(category: string | undefined, engine: string): string[] {
  return [...new Set([category ?? '', engine].filter(Boolean))];
}
