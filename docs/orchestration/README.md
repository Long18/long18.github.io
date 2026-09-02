# Orchestration

Status: Draft

Briefs and reports for the portfolio v4 orchestrator loop (plan → beads → Cursor CLI workers → METRICS).

## Contents

| Entry | Holds |
|---|---|
| [orchestrator-brief.md](orchestrator-brief.md) | Full orchestrator contract (SSOT for `/goal`) |
| [goal-paste.md](goal-paste.md) | Short `/goal` paste under the 4000-character limit |
| [inventory-m1.md](inventory-m1.md) | This repo vs Port for M1 |
| [briefs/](briefs/) | Per-bead worker briefs |
| [reports/](reports/) | Worker METRICS reports |

## Known gaps

- Worker wave history is not summarized beyond per-bead report files.
- No automated dispatcher yet; orchestrator launches `agent -p` by hand.
