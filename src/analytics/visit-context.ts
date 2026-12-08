/** Screen size and time zone sent once with the session; nothing that fingerprints a device. */
export function visitContext(): { viewport: string | null; timezone: string | null } {
  let timezone: string | null = null
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null
  } catch {
    // Intl may be missing in old browsers
  }
  return { viewport: `${window.innerWidth}x${window.innerHeight}`, timezone }
}
