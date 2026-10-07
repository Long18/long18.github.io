# Fidelity shots

Status: Planned

Compare Port prototype screens with the v4 experience at fixed viewports. Outputs are local PNGs under `evidence/fidelity/` (gitignored).

## Prerequisites

- Port research tree at `/Users/long18/Desktop/Projects/Port` (read-only prototypes).
- v4 dev server already serving `http://localhost:5173/?experience` (do not start a second server from this script).
- System Google Chrome (Playwright `channel: 'chrome'`; do not run `playwright install`).

## Run

From the repository root:

```bash
perl -e 'alarm 300; exec @ARGV' node scripts/fidelity-shots.mjs
```

`FIDELITY_ONLY=gate,stage-3-stack` limits the run to the named pairs, so parallel runs do not overwrite each other's files.

The script waits at least four seconds on each scene before capture. Each pair produces Port and v4 full-frame PNGs plus a side-by-side composite, at **1280×800** and **375×812**.

## Pair table

| Pair name | Port file | v4 state reached |
|---|---|---|
| `gate` | `prototypes/screens/gate.html` | Opening gate (Stage 0), before hold completes (`data-state=gate`) |
| `stage-1-player` | `stage-1-player.html` | Stage 1 beat 0: opening-gate handover to Player, `scrollToLocal` t=0 (no LV 01 jump) |
| `stage-2-shipped` | `stage-2-shipped.html` | Stage 2 (Shipped), LV 02 |
| `stage-3-stack` | `stage-3-stack.html` | Stage 3 (Stack), LV 03 |
| `stage-4-timeline` | `stage-4-timeline.html` | Stage 4 (Timeline), LV 04 |
| `stage-5-explore` | `stage-5-explore.html` | Stage 5 (Explore), LV 05 map view (`data-view="city"`) |
| `stage-end-gate` | `stage-end-gate.html` | End-of-stage hold on Shipped (scroll to continue gate) |
| `stage-jump` | `stage-jump.html` | Ruler jump in progress (Player → Timeline) |
| `loader` | `loader.html` | Loading phase counter |
| `menu-open` | `menu-open.html` | Dock menu open |
| `contact-dialog` | `contact-dialog.html` | Contact dialog on Explore |

Output naming: `evidence/fidelity/<pair>-<width>x<height>-{port,v4,pair}.png`.

## Known gaps

- Narrow (375×812) v4 shots for stage pairs reuse navigation done at 1280×800, then resize; loader always captures at the active viewport without that shortcut.