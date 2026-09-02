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

## Known gaps

- Numeric budgets (ms, MB, draw calls) are set after the first device pass in M4–M5.
