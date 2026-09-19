# Asset manifest

Status: Planned

Every file under `public/assets/` that ships with v4 is listed here with its licence and use. An asset without a row must not ship.

| Asset | Path | Licence | Use |
|---|---|---|---|
| Baloo 2 Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-baloo-2.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-baloo-2.txt` | Subsets: latin, latin-ext, vietnamese. `--font-display` in `src/styles/tokens.css`; headings and display type |
| Nunito Variable | `public/fonts/` (latin, latin-ext, vietnamese `.woff2`; `LICENSE-nunito.txt`) | SIL OFL 1.1 — `public/fonts/LICENSE-nunito.txt` | Subsets: latin, latin-ext, vietnamese. `--font-ui`, `--font-label` in `src/styles/tokens.css`; body, HUD and UI text |

## Known gaps

- Models and media are not checked in yet.