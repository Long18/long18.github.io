/** Public Storage URL for an admin-uploaded explore GLB (`media` bucket). */
export function exploreModelPublicUrl(modelPath: string | null): string | null {
  if (!modelPath) return null;
  if (modelPath.startsWith('http://') || modelPath.startsWith('https://')) return modelPath;
  const base = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  if (!base) return null;
  const path = modelPath.replace(/^\//, '');
  return `${base.replace(/\/$/, '')}/storage/v1/object/public/media/${path}`;
}