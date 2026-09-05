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

## Known gaps

- From wave 3, raw CLI logs stay outside `docs/` (they broke check-docs mid-run); only METRICS reports are filed here.
