# Orchestration

Status: Draft

Briefs and reports for the portfolio v4 orchestrator loop (plan → beads → Cursor CLI workers → METRICS).

## Contents

| Entry | Holds |
|---|---|
| [orchestrator-brief.md](orchestrator-brief.md) | Full orchestrator contract (SSOT for `/goal`) |
| [goal-paste.md](goal-paste.md) | Short `/goal` paste under the 4000-character limit |
| [inventory-m1.md](inventory-m1.md) | This repo vs Port for M1 |
| [briefs/](briefs/) | Per-task worker briefs |
| [handoff-framing-commits.md](handoff-framing-commits.md) | Commit plan for the framing fidelity working tree (bead `581`) |
| [reports/](reports/) | Worker METRICS reports |
| [workflows/](workflows/) | Reusable workflow definitions (feature, bugfix, parallel, worktree) |
| [evaluation.md](evaluation.md) | Phase 5 evaluation plan (3 representative tasks) |
| [evaluation-report.md](evaluation-report.md) | Phase 5 evaluation report (simulated results) |

## Known gaps

- Worker wave history is not summarized beyond per-bead report files.
- No automated dispatcher yet; orchestrator launches `agent -p` by hand.
