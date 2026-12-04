# Zero University reference: the sequence to reproduce

Status: draft, beats 0 to 5 recorded; personalised (D47).

The beats below record Zero's page as measured. The port keeps Zero's mechanics and replaces its identity (D47): the colours named here (greens, mint, cyan, the red hall) are now the lineage palette of the earlier versions (`--lineage-*`, `--scene-*` in `src/styles/tokens.css`), and Zero's words are now the owner's lines.

The owner asked for a 1:1 copy of the order, look, gestures and sound of `why.zero.university` (D41). This file records what the live page shows, in order, measured with headless Chrome at 1280x760. The copy text is the owner's; the pictures, models and sounds are Zero's trial assets (see `docs/assets/manifest.md`, not licensed, not for release).

## Sequence

| # | Beat | What the page shows | Gesture |
|---|------|---------------------|---------|
| 0 | Loading | Dark green radial gradient, a rolling digit counter bottom-left that runs 99 to 0 | none |
| 1 | Frost | Full-screen ice texture, the counter now drawn as frosted numerals, a green hand frozen under the ice, label `DRAW A ZERO`, a glowing dot with a trail follows the pointer | draw a circle with a held pointer |
| 2 | Burst | White bloom ring, a gold four-point star, the HUD fades in: XP pill top right counts 23, 93, 100; ruler top centre (`-100 BZ` to `0 BZ`); `SCROLL` hint; bottom dock (logo, `Join Beta`, menu); a hand-shaped cursor | none |
| 3 | Title | Serif script wordmark "You Believed" on white with a mint vignette | scroll |
| 4 | Hero | Green hand reaching in from the right, app marks on discs orbiting it; serif script copy "College would land You [a job]" | pointer parallax, scroll |
| 5 | A Job | A second, human hand enters from the right; a garden with columns, water, god rays and falling pink petals; `JOB` set in serif | `TAP` / `HOLD` gate: scrolling stops until the pointer is held |
| 6+ | see "Beats after the first hold" below | | |

## Rules for the copy

- Do not scroll past the gate by wheel alone: the page stays on the beat until `HOLD` completes.
- The HUD (XP pill, ruler, dock, hint) is the same in every beat after the burst.
- Review the remaining beats the same way before building them: record, list, then build.

## Beats after the first hold (wheel pixels from the start after the circle; headless, 300 px steps)

| Px | Beat | Shows | Gesture |
|---|---|---|---|
| 3,900 | Gate 1 | white ring, label `TAP` / `HOLD`, scrolling locked | press and hold at the ring about 2 s; XP 100 to 200 |
| 4,200-5,100 | Red hall | script `That's Bullsh*t`, a raised human hand, red light curtains; ruler near -75 BZ | scroll |
| 5,400-9,300 | Glass shatter | glass breaks, shards carry stats: `43%`, `50%` (drop in grad hiring), `Worst since 1988`, `73%`, `25%`, `70%`; hand stays centred; ends with the hand and loose shards | scroll |
| 9,600-11,400 | Money | a grey hand on a giant 100 bill (XP 300); green bills fall over faded chalkboard formulas and burn with embers; script `University sells` | scroll |
| 12,000-12,300 | Paper | script `Paper`, glowing mint on black-green | scroll |
| 12,600-15,000 | Companies want someone who can do the Job | paper shredded into strips, diplomas and newspaper clippings floating in 3D with hiring-leader quotes; words `but Companies`, `want Someone`, `who can do the`, `Job` | scroll |
| 15,300-15,600 | Disconnect | `see the Disconnect`, ripped strips, blurred fragments | scroll |
| 15,900-16,800 | Why we exist, gate 2 | `and that's Why`, `we had to Exist`; ring `TAP HOLD` at about 16,500 with an orbiting dashed circle; XP 400 | press and hold (about 3 s) |
| 17,400-19,500 | Clouds, Introducing | white screen, clouds part to an aerial city; `Introducing`, large wordmark `zero`, `where WORK gets Real` | scroll |
| 20,100-24,300 | Cloud copy | `Real projects from companies`, `Real tools that teams use everyday`, `Real skills that employers need`, `GET Hired into`, `world's most in-demand Careers` | scroll |
| 24,600-25,200 | City | isometric aerial city with company towers | scroll |
| 25,500-25,800 | Explorer and call to action | free-explore map, joystick bottom-left, zoom buttons bottom-right; the Join Beta pill becomes an email field; ground text `JOIN THE WAITLIST`; ruler hides; XP 500; the wheel stops working | explore |

Ruler: about -100 BZ at the start, -75 at 4,200, -50 at 9,500, -25 at 17,500, 0 at 25,500; it slides about 16 px per 300 px of wheel. No separate tunnel or chalkboard beat exists; the formulas are a faint backdrop behind the money.

Reversibility: scrolling back up reverses motion and visuals inside a segment. Both gates and the final explorer are one-way: after gate 1 you cannot return to the garden, after gate 2 you cannot return to "we had to Exist". XP from a hold is permanent.

Copy: the words above are Zero's; the port no longer shows them (D47). `zero/zero-text-specs.ts` keeps each of Zero's slots (width share, anchor, scroll window) and names the owner's site-text key it draws (`stage.<stage>.<key>`, edited in the admin Story tab); `zero/zero-text-lines.ts` reads the copy in the snapshot's locale and falls back to "Coming soon" / "Sắp có"; `zero/zero-text-canvas.ts` draws each line once on a canvas texture in Zero's composition (D51: small words above-left, the key word large with a script swash capital, small words below-right, in Playfair Display and Imperial Script), after both faces load; do not set a line as one even block of the display face: it reads as foreign next to Zero's sprites; do not start the serif rest of the key word from the swash capital's advance width: Imperial Script's main stroke sits right of its advance, so "Engineer" read as "Cngineer" and "Shipped" as "hipped" (the rest starts at 0.9 of the capital's ink right edge, and the tier above sits over the capital's ink top); `zero/zero-texts.ts` shows it with Zero's reveal shader and timing on the camera. `texts.ktx2` is not loaded. Slots still without owner copy: `stage.stack.beat-5`, `stage.stack.beat-6`, `stage.timeline.beat-5`, `stage.timeline.beat-6`.

Colour: every colour of stages 1 to 4, the gate and the HUD comes from a token (D47). The loading field and gate run from the lineage yellow glow to smoky black; the hero sky is vegas gold to paper; the hall of stage 2 is a deepened bittersweet; stage 3 is jet to eerie black with a yellow tunnel; stage lines are smoky black on the light stages and lineage yellow on the dark ones. Zero's own pictures (the garden, the red curtain clip, the green hand's texture, the leather) keep their colours until the owner supplies art.

## Known gaps

- Personalisation (D47): the stage lines are drawn from the world's snapshot at mount, so switching the language mid-visit keeps the earlier language until reload. Four slots have no owner copy yet (see Copy). The ruler still counts in Zero's `BZ` (`hud.stage.label`), awaiting the owner's unit. Not checked by the owner on screen.

- Quote attributions on the clippings and the `73%` line were read from small type. The minimum hold time was not measured (about 2 s observed at gate 1). Exact timings of the intro are not recorded.
- Built so far: beat 0 (loading counter, steps of one rather than three) and beat 1 (frost, label, demo comet, circle gate through the core's existing stroke test). Beat 2 is built in part: the star video burst, the XP pill counting 0 to 100, and a script title "Hi, I am William" (placeholder copy until the owner supplies it) that lifts away as the scroll starts. Beat 4 (hero) is built in part: the hand reaches in from the right (it enters as you scroll), skill discs orbit it, and the stage text is large script lines (the owner's existing stage copy). Beat 5 is built in part: the first hold gate now ends stage 1 (as in Zero; stage 2 runs on into stage 3), the garden clip (`stage2_background_video-desktop.mp4`) fades in behind the hands, and a second hand (`human_hand_1.glb`) reaches in from the lower right, shaded with a skin matcap because Zero's skin atlas (`human_hands.ktx2`, 4096 px, several UV sets) needs Zero's own shader. The KTX2 helper `zero-ktx2.ts` is ready for the other atlases. The hold gates are now Zero's white ring at the centre with the label `Tap hold`, filled clockwise as you hold. Sound is now Zero's mp3 files (`zero-sound.ts`): beds that crossfade by stage, `fx_loader` on the circle, `fx_xp-topup` 5.5 s later, `fx_hand-entry` at the first scroll, `fx_hold-button` while holding, `fx_glass-shatter` and `fx_tunnel` on the stage changes; not yet heard by the owner. The levels follow Zero's audio table (`zero-sound-levels.ts`): the hold sound is stretched to the hold (rate = file length / hold length x 0.75, resumed where the hold stands), stage 1's hold crossfades the stage 1 and stage 2 beds linearly, the glass plays 0.45 s into stage 2, the tunnel plays at a third of its speed, stage 4's bed is at 1 and stage 5 keeps it at 0.6 under its own, the drawing sound follows pointer speed (volume up to 0.255, rate 0.7 to 1.4, speed smoothed 0.55/0.45 and decaying at exp(-5 dt)), and stage 3's bills burn as one loop summing 0.05 x 4 b (1 - b) per bill (Zero runs one loop per bill). Pitch moves with rate, as Howler's does. Stage 2 is built in part: the red hall, the raised arm and the glass that breaks as you scroll (`shipped-set.ts`); the stat numbers on the shards are not. Stage 3 is built in part: a giant bill burns from its rim with embers while smaller bills fall (`stack-money.ts`); the chalkboard formulas, `University sells`, the clippings and the burn sound are not; the bill itself is Zero's. Stage 4 is built in part: clouds part to show Zero's aerial city map, and the owner's timeline rides on it (`timeline-set.ts`); the `Introducing` wordmark and the tunnel pulse are not. The gate scene now has the green hand (`loader_hand.glb`, static) frozen under the ice on the loading field (`press-start-set.ts`); the pointer wipes the frost to reveal it. The old jelly crew, pedestal, bubbles and coin fountain of the press-start set are removed, with their files and their bubble copy. The gate has a pointer dot with a short tail that follows the pointer; only a held pointer wipes the ice, which grows back at Zero's rate (exp(-0.2 dt)); the garden has pink petals drifting down and the mint field fades out as the garden fades in. The garden is built from the layers of `garden-godrays.ktx2` (sky and lake panel, lake band, flower hills left and right, two columns, grass in front; rectangles measured from a render of the sheet), and hides the world's ground (`WorldSetContext.ground`) once it shows. The file named `stage2_background_video-desktop.mp4` is not the garden: it is the red curtain of stage 2 and now backs the red hall. The hero sky is vegas gold fading to paper at the horizon (D47), and one of the sheet's god-ray strips is added over the garden. The centred lines of stages 2 to 4 arrive with Zero's reveal (`zero-title.css`: a left-to-right wipe over 4 s out-expo with a blur that clears and a brief flare; none under reduced motion); not checked on screen yet. Not built: the other two god-ray strips, the green hand moving to the left in the garden, the orbiting dashed circle on gate 2, the hand under the ice, the pointer dot, sounds, Zero's HUD look (the old pills and stage text still show), and everything from beat 3.

## Measurements (headless Chrome, software GL, about 14 fps; times run about 1.5x slower than a GPU machine)

Loader and gate:

- First paint: body `rgb(28,72,57)`, a fixed radial gradient (`ellipse 126.7vw 143.4vh at 50% 130%`, stops `#d4f6eb` 15.9%, `#b3ded1` 26.2%, `#91c7b7` 36.5%, `#70af9c` 46.8%, `#4e9782` 57.1%, `#356f5e` 78.6%, `#1c4839` 100%), a white bold counter bottom-left (about 126px at 760px tall).
- The counter steps `99 - floor(progress*33)*3`: 99, 96, ... 3, then 0; at the end it slides up, becomes the white logo, and slides off.
- Frost: `frost.webp` plus `frost_normal.webp`; the pointer wipes a dot with a decaying trail out of the ice (trail fade 0.97, head fade 0.95).
- Label `DRAW A ZERO`: mono 20px, white, shimmer gradient (9 s loop), centred. A demo comet runs round a ring (40vh wide, 2 s sweep, 2 s pause) until the player draws.
- Circle test (normalised device coordinates, one sample per frame): at least 20 samples, mean radius at least 0.02, radius spread (std/mean) at most 0.35, swept angle at least 5.76 rad, an open arc is accepted. Ellipses pass.
- On success: `fx_loader` whoosh, a star video burst, the ice clears, XP counts 0 to 100 after about 5.5 s (`fx_xp-topup`), then "You Believed" (a texture in `texts.ktx2`), the SCROLL hint and the ruler at about +9.5 s.

HUD (after the burst): XP pill top right (glass, 109x44, star icon, count, `XP`; each award counts +100 over 2 s with a white flash and a gold ring); audio button top left (40px glass circle, wave icon); ruler top centre (300x60, ticks 12px apart, labels `-100 BZ` ... `0 BZ`); `SCROLL` pill (bottom 102px, dot bobbing 2 s); dock at the bottom (green logo circle, dark `Join Beta` pill 320x48, white menu circle); `Beta is open to everyone. Start now` pill above the dock. The cursor is a hand drawn from `cursors_atlas.webp`.

Fonts: Supply Sans (text), PP Supply Mono (labels), STK Bureau Serif and a script face for the titles (the script titles are textures). Zero's fonts are not ours; keep the project's own fonts until the owner supplies licences.

Sound (Howler, armed by the first pointerdown): `amb_stage1` bed (0.55, loop), `fx_loader-drag` while drawing (volume and rate follow pointer speed), `fx_loader` on the circle, `fx_xp-topup` on every +100 XP, `fx_hand-entry` at the first scroll of the hero, `fx_hold-button` while holding (hold takes about 3 s), `amb_stage2-3` crossfade, `fx_glass-shatter` (gate 1 to 2), `fx_tunnel` (gate 3 to 4), `amb_stage4-5` / `amb_stage5`, `fx_money-burn` (0.05, loop), `fx_whoosh` and `fx_click` for the HUD.
