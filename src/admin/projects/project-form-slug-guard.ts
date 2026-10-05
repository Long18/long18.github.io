export function needsPublishedSlugConfirm(
  published: boolean,
  savedSlug: string | undefined,
  draftSlug: string,
): boolean {
  return published && savedSlug !== undefined && draftSlug !== savedSlug;
}