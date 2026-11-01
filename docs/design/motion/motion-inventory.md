# Motion inventory

Status: Draft

One row per animated surface. Columns: surface, trigger, duration token, reduced-motion behaviour.

| Surface | Trigger | Duration | Reduced motion |
|---|---|---|---|
| Stage beat lines | Stage enter and exit | `--duration-beat-in`, `--duration-slow` | End state at once |
| Loader word and unit line | Loading, and again when it ends | `scrambleTo` 1.1 s (0.6 s on exit), `revealLines` | End text, no tween |
| Loader curtain | Phase leaves `loading` | `--duration-curtain` after `--duration-slow` | Panel hidden at once |
| Project cover flight | Page change | `--duration-fly` | Instant |
| Page change slide | Page change | `--duration-page-out`, `--duration-page-in` | Instant |

Helpers for the next rows live in `src/motion/` (D38): `revealLines` (line mask rise), `scrambleTo` (title scramble), `revealImage` (clip-path open with settle), `flipTransform` (cover flight box maths). Each surface that uses one is added here when it lands.

## Known gaps

- Loader, stage curtain, text reveals and Explore hover rows follow with beads S3 to S7.
