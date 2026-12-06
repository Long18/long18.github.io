import type { BypassFinding, ProbeSignal } from './constants'
import { isTrackerSignal } from './utils'
import { finding } from './utils'

/**
 * Compare observations taken with no choice, after Reject, and after cookies
 * were deleted. Necessary cookies (auth, the consent record, locale) are ignored.
 */
export function detectConsentBypass(
  signals: readonly ProbeSignal[],
  options?: { globalPrivacyControl?: boolean },
): BypassFinding[] {
  const findings: BypassFinding[] = []
  const seenCookieValues = new Map<string, string>()

  for (const signal of signals) {
    if (signal.kind !== 'cookie' || signal.phase === 'after_clear' || !signal.value) continue
    if (!isTrackerSignal(signal.name)) continue
    seenCookieValues.set(signal.name, signal.value)
  }

  for (const signal of signals) {
    if (!isTrackerSignal(signal.name)) continue

    if (signal.phase === 'before_choice') {
      findings.push(finding(
        'implicit_consent',
        signal.name,
        `${signal.kind} "${signal.name}" appeared before any consent choice`,
      ))
    }

    if (signal.phase === 'after_reject') {
      findings.push(finding(
        'ignored_choice',
        signal.name,
        `${signal.kind} "${signal.name}" was still present after reject`,
      ))
    }

    if (
      options?.globalPrivacyControl &&
      (signal.phase === 'before_choice' || signal.phase === 'after_reject')
    ) {
      findings.push(finding(
        'gpc_ignored',
        signal.name,
        `${signal.kind} "${signal.name}" continued while Global Privacy Control was on`,
      ))
    }

    if (signal.phase === 'after_clear' && signal.kind === 'cookie') {
      const previous = seenCookieValues.get(signal.name)
      const sameIdentifier = previous !== undefined && signal.value !== undefined && previous === signal.value
      findings.push(finding(
        'cookie_respawn',
        signal.name,
        sameIdentifier
          ? `cookie "${signal.name}" returned with the same value after deletion`
          : `cookie "${signal.name}" was recreated after deletion`,
      ))
    }
  }

  return findings
}