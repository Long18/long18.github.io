# Fidelity shots

Status: Draft

The owner reviews each stage of the ink redesign (D33, D34) on the running site at 1440 px and 500 px. `scripts/fidelity-shots.mjs` captures those shots. There is no Port compare: the Port prototypes are no longer the reference. A stage bead closes only after the owner accepts that stage's shots.

## 1. Run

```bash
pnpm build
perl -e 'alarm 600; exec @ARGV' node scripts/fidelity-shots.mjs [stage-id]
```

- With no argument it captures all six screens. A stage id (`press-start`, `player`, `shipped`, `stack`, `timeline`, `explore`) captures that screen only.
- It serves `dist/` with `vite preview` on port 4179 and stops it afterwards. `FIDELITY_URL=http://localhost:5173` uses a server you already run instead (the dev server works).
- System Google Chrome (`channel: 'chrome'`, never `playwright install`), with software WebGL flags so the actors layer renders.

## 2. What it does

1. Opens `/?experience`, accepts the cookie banner if shown, waits for the loader to open (`.loader[data-open]`) and for the gate.
2. Captures `press-start`, holds Space to start, then for each stage clicks its ruler jump and wheels forward to the end of that stage (full local progress), and captures it.
3. On `explore` it also opens the first marker's card and captures `explore-card`.

Outputs: `evidence/ink/review/<screen>-<width>.png` at 1440×900 and 500×900. `evidence/` is git-ignored: never stage it.

## 3. Owner review flow

1. The worker runs the script for the stage and lists the files.
2. The owner opens the pairs, accepts or sends notes per stage.
3. The stage bead closes after acceptance; notes become a new bead.

## Known gaps

- Shots are one frame at the end of each stage; mid-stage motion is not captured.
- Stages 1 to 4 are steered with the wheel by watching the ruler and land within about 0.01 of the stage end; Explore is captured right after the ruler jump because the wheel zooms its map.
- Admin is not captured (it needs local Supabase).
