/** Screen size, time zone and optional Client Hints; nothing that fingerprints a device. */

export type ClientHintsPayload = {
  device_model: string | null
  ua_platform: string | null
  ua_platform_version: string | null
  ua_brands: { brand: string; version: string }[] | null
}

type UaData = {
  getHighEntropyValues: (hints: string[]) => Promise<Record<string, unknown>>
}

const HINTS_TIMEOUT_MS = 300

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, 120) : null)

/** Shapes a getHighEntropyValues answer into the session fields the edge merges. */
export function clientHintsFromValues(values: Record<string, unknown>): ClientHintsPayload {
  const list = Array.isArray(values.fullVersionList)
    ? values.fullVersionList
        .filter((row): row is { brand: string; version: string } =>
          Boolean(row && typeof row === 'object' && typeof (row as { brand?: unknown }).brand === 'string' && typeof (row as { version?: unknown }).version === 'string'),
        )
        .map((row) => ({ brand: row.brand.slice(0, 64), version: row.version.slice(0, 32) }))
    : null
  return {
    device_model: text(values.model),
    ua_platform: text(values.platform),
    ua_platform_version: text(values.platformVersion),
    ua_brands: list && list.length > 0 ? list : null,
  }
}

export function visitContext(): { viewport: string | null; timezone: string | null } {
  let timezone: string | null = null
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? null
  } catch {
    // Intl may be missing in old browsers
  }
  return { viewport: `${window.innerWidth}x${window.innerHeight}`, timezone }
}

/**
 * Chromium Client Hints when the API exists; null on Safari/Firefox, reject or timeout.
 * `timeoutMs` is for tests; production uses 300 ms so the first flush usually has the answer.
 */
export async function clientHints(timeoutMs = HINTS_TIMEOUT_MS): Promise<ClientHintsPayload | null> {
  const uaData = (navigator as Navigator & { userAgentData?: UaData }).userAgentData
  if (!uaData?.getHighEntropyValues) return null
  try {
    const values = await Promise.race([
      uaData.getHighEntropyValues(['platform', 'platformVersion', 'model', 'fullVersionList', 'mobile']),
      new Promise<null>((resolve) => {
        window.setTimeout(() => resolve(null), timeoutMs)
      }),
    ])
    return values ? clientHintsFromValues(values) : null
  } catch {
    return null
  }
}
