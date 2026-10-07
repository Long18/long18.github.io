# Report — long18_github_io-kd8.23

Status: Done (one cover linked in the local snapshot; nine published projects still have no image in the repo; not committed, bead not closed; see Known gaps)

```
STATUS: pass
BEAD: long18_github_io-kd8.23
FILES:
src/content/snapshot/generated/en.json (gitignored)
src/content/snapshot/generated/vi.json (gitignored)
docs/orchestration/reports/long18_github_io-kd8.23.md
docs/orchestration/reports/README.md
COMMANDS:
node -e (list each project's slug, cover and hero in both snapshots)
grep image paths in Port prototypes/plain/projects/*.html and prototypes/layers/10-scene/subjects/game.js
find public (not public/archive) for every image file and every uncovered slug
node -e (set cover and hero; parse en.json and vi.json)
METRICS:
- typecheck: skipped (brief: JSON only)
- lint: skipped
- unit: skipped
- verify: skipped (brief: do not run pnpm verify)
- json parse: pass (en.json, vi.json)
NOTES:
- Ten published projects had no cover: melody-connect, dopameme, jewel-sort, decor-room, tap-music, word-music, cat-band, singing-cats, amakara, fairpay.
- One matched a file on disk: melody-connect.
- game.js names no image files. The Port plain pages point at ../media/stills/*.svg and ../media/*.jpg|gif. None of those files are in this repo.
- No downloads, no copied files, no invented paths.
ASK: none
```

## Paths set

| Project | Field | Path set | Matched file |
| --- | --- | --- | --- |
| melody-connect | `cover` and `hero` (en and vi) | `/art/s2-pane-melody-connect.jpg` | `public/art/s2-pane-melody-connect.jpg` (768×432 JPEG) |

The media record copies the shape of the existing heroic-defense cover: id `pm10000017-cover` or `pm10000017-hero`, `kind: image`, `speed: still`, `width: 768`, `height: 432`, `asset_path` equal to `path`. The alt text is "Melody Connect: Tile Master cover", following the "<title> cover" pattern already in the snapshot.

## No file in the repo

dopameme, jewel-sort, decor-room, tap-music, word-music, cat-band, singing-cats, amakara and fairpay. No file under `public/` (outside `public/archive/`) has the slug or the project name in its path. Port has SVG stills for decor-room, singing-cats and word-music (`prototypes/media/stills/*.svg`), but they are not in this repo, so the brief does not allow linking them.

## Known gaps

- The generated snapshot is gitignored, and the next snapshot build overwrites it. To keep the melody-connect cover, the owner needs to add the media row in Supabase (admin), or add it to the seed.
- `public/art/s2-pane-melody-connect.jpg` is AI placeholder art made for the Stage 2 pane (`docs/assets/manifest.md`, "Generated placeholder art"). It is not a real game screenshot. It is 16:9, like several other covers (matching-casino, pino-racing, the-brave).
- Nine published projects still have no cover or hero.
- The app was not run, so the cover has not been checked in a browser.
