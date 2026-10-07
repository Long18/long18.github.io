const SIMPLE_ICONS = 'https://cdn.jsdelivr.net/npm/simple-icons@16/icons/';

export function simpleIconsSvgUrl(slug: string): string {
  return `${SIMPLE_ICONS}${encodeURIComponent(slug.trim().toLowerCase())}.svg`;
}

/** Port `admin.js`: malformed slugs never reach Save. */
export function skillIconSlugFormatError(slug: string | null | undefined): string | null {
  const raw = slug?.trim();
  if (!raw) return null;
  const s = raw.toLowerCase();
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(s)) {
    return `Use a Simple Icons slug like unity or typescript.`;
  }
  return null;
}

export function skillMarkLetters(name: string, mark: string | null | undefined): string {
  const m = mark?.trim();
  if (m) return m.slice(0, 3);
  return name.trim().replace(/\s+/g, '').slice(0, 2);
}