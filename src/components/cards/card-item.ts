/** What the card floor needs to draw one project, whichever page it sits on. */
export type CardItem = {
  id: string;
  slug: string;
  title: string;
  href: string;
  category: string;
  categorySlug: string;
  engine: string;
  year: string;
  role: string;
  headline: string;
  highlights: string[];
  /** The picture on the face; null shows the "Coming soon" poster. Width and height decide whether it folds. */
  cover: { src: string; width: number | null; height: number | null; alt: string } | null;
};

export type CardLabels = {
  soon: string;
  floor: string;
  hint: string;
  /** "Folds open ×{n}": fill `n` with the panel count. */
  fold: string;
  look: string;
  previous: string;
  next: string;
  flip: string;
  close: string;
  front: string;
  back: string;
  role: string;
  /** The link on the opened card, e.g. "Open the project". */
  open: string;
};
