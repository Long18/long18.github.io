export function logAnalyticsEvent(
  name: string,
  payload: Record<string, unknown>,
): void {
  if (import.meta.env.PROD) return;
  console.log(`[Analytics] ${name}`, payload);
}