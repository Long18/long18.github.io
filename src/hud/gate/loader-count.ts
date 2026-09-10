export function formatLoaderCount(loadProgress: number): string {
  const value = Math.min(100, Math.max(0, Math.floor(loadProgress)));
  return String(value).padStart(2, '0');
}