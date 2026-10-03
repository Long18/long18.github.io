export function anchorFromEnglishTitle(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}

export function normalizeSectionSlug(slug: string): string {
  const next = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return next || 'section';
}

export function slugFromTitleUnlessEdited(
  enTitle: string,
  currentSlug: string,
  slugEdited: boolean,
): string {
  if (slugEdited) return normalizeSectionSlug(currentSlug);
  return anchorFromEnglishTitle(enTitle);
}