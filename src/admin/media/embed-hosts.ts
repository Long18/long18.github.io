/** shortcut: admin-only until a shared constant exists under content/plain */

const HOST_PATTERNS = [
  /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]+/i,
  /^https?:\/\/(www\.)?youtube\.com\/embed\/[\w-]+/i,
  /^https?:\/\/youtu\.be\/[\w-]+/i,
  /^https?:\/\/(www\.)?youtube-nocookie\.com\/embed\/[\w-]+/i,
  /^https?:\/\/(www\.)?vimeo\.com\/\d+/i,
  /^https?:\/\/player\.vimeo\.com\/video\/\d+/i,
  /^https?:\/\/itch\.io\/embed(-upload)?\/\d+/i,
  /^https?:\/\/(www\.)?streamable\.com\/(e\/)?\w+/i,
  /^https?:\/\/(www\.)?loom\.com\/(share|embed)\/\w+/i,
];

export function isAllowedEmbedUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return HOST_PATTERNS.some((re) => re.test(trimmed));
}
