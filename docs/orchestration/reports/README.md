# Worker reports

Status: Draft

METRICS reports written by Cursor CLI workers. Filename matches bead id.

## Contents

| Entry | Notes |
|---|---|
| [long18_github_io-p1h.1.txt](long18_github_io-p1h.1.txt) | METRICS — pass; bead closed |
| [long18_github_io-p1h.1.agent-log.txt](long18_github_io-p1h.1.agent-log.txt) | Raw CLI log |
| [long18_github_io-fpw.1.txt](long18_github_io-fpw.1.txt) | METRICS — folder tree + eslint boundaries |
| [long18_github_io-fpw.1.agent-log.txt](long18_github_io-fpw.1.agent-log.txt) | Raw CLI log |
| [long18_github_io-fpw.2.txt](long18_github_io-fpw.2.txt) | METRICS — closed after orchestrator re-verify |
| [long18_github_io-fpw.2.agent-log.txt](long18_github_io-fpw.2.agent-log.txt) | Raw CLI log |
| [long18_github_io-fpw.4.txt](long18_github_io-fpw.4.txt) | METRICS — closed after orchestrator re-verify |
| [long18_github_io-fpw.4.agent-log.txt](long18_github_io-fpw.4.agent-log.txt) | Raw CLI log |
| [long18_github_io-fpw.3.txt](long18_github_io-fpw.3.txt) | METRICS — canvas + quality; closed after vite.config fix |
| [long18_github_io-fpw.6.txt](long18_github_io-fpw.6.txt) | METRICS — loading state; pass |
| [long18_github_io-fpw.5.txt](long18_github_io-fpw.5.txt) | METRICS — legacy Next archived as /archive/v3; closed after re-verify |
| [long18_github_io-fpw.8.txt](long18_github_io-fpw.8.txt) | METRICS — legacy service worker kill switch; pass |
| [long18_github_io-fpw.7.txt](long18_github_io-fpw.7.txt) | METRICS — Supabase env names; docs-only pass |
| [long18_github_io-3fm.1.txt](long18_github_io-3fm.1.txt) | METRICS — core scroll; pass |
| [long18_github_io-3fm.2.txt](long18_github_io-3fm.2.txt) | METRICS — core timeline; pass |
| [long18_github_io-3fm.3.txt](long18_github_io-3fm.3.txt) | METRICS — core gates; pass |
| [long18_github_io-3fm.4.txt](long18_github_io-3fm.4.txt) | METRICS — core covers; pass |
| [long18_github_io-3fm.5.txt](long18_github_io-3fm.5.txt) | METRICS — quality stepper; pass |
| [long18_github_io-3fm.6.txt](long18_github_io-3fm.6.txt) | METRICS — camera rig math; pass |
| [long18_github_io-3fm.7.txt](long18_github_io-3fm.7.txt) | METRICS — engine facade; pass; split follow-up 3fm.15 |
| [long18_github_io-3fm.11.txt](long18_github_io-3fm.11.txt) | METRICS — HUD i18n strings; pass; VI needs owner review |
| [long18_github_io-3fm.15.txt](long18_github_io-3fm.15.txt) | METRICS — engine split + import test; pass |
| [long18_github_io-3fm.8.txt](long18_github_io-3fm.8.txt) | METRICS — Zustand store; pass; payload gap → 3fm.16 |
| [long18_github_io-3fm.9.txt](long18_github_io-3fm.9.txt) | METRICS — input; pass; intent shape → 3fm.16 |
| [long18_github_io-3fm.16.txt](long18_github_io-3fm.16.txt) | METRICS — intents with payloads; pass after orchestrator split |
| [long18_github_io-3fm.10.txt](long18_github_io-3fm.10.txt) | METRICS — frame loop, stages, HUD root; pass; gate gap → 3fm.17 |
| [long18_github_io-3fm.17.txt](long18_github_io-3fm.17.txt) | METRICS — stage-end gates; pass |
| [long18_github_io-3fm.12.txt](long18_github_io-3fm.12.txt) | METRICS — HUD gate, hint, loader; pass |
| [long18_github_io-3fm.13.txt](long18_github_io-3fm.13.txt) | METRICS — HUD ruler, timeline, jump; pass |
| [long18_github_io-3fm.14.txt](long18_github_io-3fm.14.txt) | METRICS — HUD dock, sound, language; pass |

## Known gaps

- From wave 3, raw CLI logs stay outside `docs/` (they broke check-docs mid-run); only METRICS reports are filed here.
