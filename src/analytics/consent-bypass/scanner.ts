import type { BypassFinding, SourceFile } from './constants'
import { CONSENT_GATE_MARKERS, TRACKER_HOSTS } from './constants'
import { finding } from './utils'

/** Flags tracker hosts in files that never consult the consent gate. */
export function findHardcodedTrackers(files: readonly SourceFile[]): BypassFinding[] {
  const findings: BypassFinding[] = []

  for (const file of files) {
    if (file.path.endsWith('consent-bypass-probe.ts')) continue
    const gated = CONSENT_GATE_MARKERS.some((marker) => file.source.includes(marker))
    if (gated) continue

    const lines = file.source.split('\n')
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]?.toLowerCase() ?? ''
      for (const host of TRACKER_HOSTS) {
        if (!line.includes(host)) continue
        findings.push(finding(
          'hardcoded_tracker',
          host,
          `${file.path}:${index + 1} references ${host} outside the consent gate`,
        ))
      }
    }
  }

  return findings
}