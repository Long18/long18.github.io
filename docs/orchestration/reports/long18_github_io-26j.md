# Report — long18_github_io-26j

Status: Pass — production section split applied

Backup refreshed from `user-supabase personal` `execute_sql` before any write (`evidence/section-split-backup.json`, 32 published projects, 32 sections, 45 blocks, 296 media rows). Each split ran in its own `begin` / `commit`. Block-media counts matched the pre-write counts, so none were rolled back. `melody-match` and `juicy-blast` are not in the published set.

Block images are `project_media` rows with `slot = 'block'`.

## Per-project

| slug | sections (before → after slugs) | block images (before = after) | skipped / rolled back |
|------|----------------------------------|-------------------------------|------------------------|
| amakara | room → room | 4 = 4 | skipped: ≤4 block images and no text/stats beside gallery |
| betakuma | screens → screens, screens-2 | 9 = 9 | applied |
| cat-band | play → play | 2 = 2 | skipped: ≤4 block images and no text/stats beside gallery |
| connect-music-tools | screens → screens | 2 = 2 | skipped: ≤4 block images and no text/stats beside gallery |
| crypto-quest | gameplay → gameplay, screens | 17 = 17 | applied |
| decor-room | play → play, screens | 6 = 6 | applied |
| decor-room-assets | screens → screens, screens-2 | 6 = 6 | applied |
| doggy-movement | screens → screens | 1 = 1 | skipped: ≤4 block images and no text/stats beside gallery |
| dopameme | play → play, screens | 8 = 8 | applied |
| fairpay | play → play, screens | 15 = 15 | applied |
| ffats | gameplay → gameplay, screens | 5 = 5 | applied |
| fire-fire-fire | gameplay → gameplay, screens | 8 = 8 | applied |
| fitness-scheduler | gameplay → gameplay | 3 = 3 | skipped: ≤4 block images and no text/stats beside gallery |
| heroic-defense | overview → overview, screens, results | 15 = 15 | applied |
| hexa-block-away | play → play, screens | 6 = 6 | applied |
| home-with-grandma | gameplay → gameplay | 3 = 3 | skipped: ≤4 block images and no text/stats beside gallery |
| hunting-animal | screens → screens | 1 = 1 | skipped: ≤4 block images and no text/stats beside gallery |
| ice-breaking-battle | gameplay → gameplay, screens | 7 = 7 | applied |
| jewel-sort | play → play, screens | 6 = 6 | applied |
| lijiang-trip | screens → screens | 4 = 4 | skipped: ≤4 block images and no text/stats beside gallery |
| matching-casino | gameplay → gameplay, screens, more-screens | 25 = 25 | applied |
| melody-connect | play → play, screens | 7 = 7 | applied |
| metame-amusement-park | screens → screens | 1 = 1 | skipped: ≤4 block images and no text/stats beside gallery |
| mugen-horror | gameplay → gameplay, screens, more-screens | 20 = 20 | applied |
| music-night | screens → screens, screens-2 | 8 = 8 | applied |
| pino-racing | gameplay → gameplay, screens | 11 = 11 | applied |
| singing-cats | play → play | 1 = 1 | skipped: ≤4 block images and no text/stats beside gallery |
| tap-music | screens → screens, screens-2 | 8 = 8 | applied |
| team-building-2025 | screens → screens | 4 = 4 | skipped: ≤4 block images and no text/stats beside gallery |
| the-brave | screens → screens, screens-2 | 8 = 8 | applied |
| toilet-tap-tap | screens → screens | 4 = 4 | skipped: ≤4 block images and no text/stats beside gallery |
| word-music | play → play, screens | 7 = 7 | applied |

**Summary:** 12 skipped, 20 applied, 0 rolled back. Media rows stayed 296 (no inserts or deletes). Cover and hero rows were not updated.

```
STATUS: pass
BEAD: long18_github_io-26j
FILES:
evidence/section-split-backup.json
docs/orchestration/reports/long18_github_io-26j.md
COMMANDS:
user-supabase personal execute_sql (published section/block/media select, then one begin/commit per split project, then post-check)
METRICS:
- typecheck: skipped
- lint: skipped
- unit: skipped
- verify: skipped
NOTES:
- First section kept its id, slug, and title. New sections use ids `<existing>-2`/`-3`/`-4`.
- Gameplay gallery is 3–7 images, Screens up to 10. Above 17 gallery images, More screens takes the rest (matching-casino 7+10+7, mugen-horror 7+10+2).
- Where the kept slug was already `screens`, the next section slug is `screens-2` (title still Screens / Màn hình) so `(project_id, slug)` stays unique.
- Text stays on the first section; the media clip stays there; stats move to `results`. Empty old galleries were deleted. Helper function `_section_split_apply` was dropped after the commits.
ASK: none
```

## Applied

- Production now has 55 sections and 66 blocks for the 32 published projects (was 32 and 45). The 20 projects marked for a split were split.
- Media unchanged: the md5 of all published `project_media` ids and the per-project block-media counts match `evidence/section-split-backup.json`. No empty gallery blocks, no orphan block media.
- Correction: five projects (betakuma, decor-room-assets, music-night, tap-music, the-brave) had a second section also titled Screens with slug `screens-2`. Renamed to More screens / Thêm màn hình, slug `more-screens`.
- Snapshot rebuilt from production: no duplicate section titles; all 32 project pages render with no broken images, no carousel, no sideways scroll, and one rail entry per section.

## Known gaps

- The kept first section still uses its previous title. New sections use Screens / Màn hình, More screens / Thêm màn hình, and Results / Kết quả. The owner can rename them in the admin.
- Projects whose first slug was already `screens` use `screens-2` for the second part.
