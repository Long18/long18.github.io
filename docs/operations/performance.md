# Performance

Status: Planned

## 1. Targets

- Mid-range phone at the lowest quality tier stays interactive through every stage.
- First paint of plain pages does not wait on Supabase.
- Nothing is allocated inside the frame loop; segment `teardown` releases GPU and listeners.

## 2. Practices

- Quality tiers adjust pixel ratio, shadows and post.
- Models compressed; textures in efficient formats where supported.
- Admin code never enters the public bundle.

## 3. Device pass checklist (bead `long18_github_io-ahu.4`)

Run on a mid-range phone with quality forced to **low** (`?quality=low` or the HUD stepper):

| Check | Pass when |
|---|---|
| Opening gate | Hold + scroll stays above ~45 fps; no context loss during 30 s scroll |
| Stage 2 panes | All panes visible; glass shader does not hitch on first scroll beat |
| Stage 3 stack | Workshop models load; coin ring scrub does not stutter |
| Stage 4 timeline | Cloud atlas scroll does not spike frame time above 25 ms |
| Stage 5 explore | Map pan + chip filter under 20 ms average over 10 s |
| Context loss | Airplane mode toggle or background 60 s: canvas recovers or plain fallback shows |

Record numbers in a bead note; close `ahu.4` only with a dated row in this section.

## Known gaps

- Numeric budgets (ms, MB, draw calls) are empty until the checklist row exists.
