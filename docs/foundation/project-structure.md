# Project structure

Status: Draft

Folder tree of the v4 application. Layers and import rules are in [architecture.md](architecture.md).

## 1. Tree

```
long18.github.io/
├── CLAUDE.md
├── AGENTS.md -> CLAUDE.md
├── DESIGN.md
├── README.md
├── index.html
├── docs/
├── src/
│   ├── app/                   boot, mode selection, routes, providers
│   ├── engine/
│   │   ├── core/              scroll, timeline, segments, gates, quality, loading
│   │   ├── input/             wheel, touch, pointer, keyboard → intents
│   │   ├── render/            renderer, composer, passes/, materials/, shaders/
│   │   ├── camera/            rig, paths
│   │   ├── audio/             sound table, playback
│   │   ├── assets/            loader, manifest
│   │   └── stages/            one folder per stage
│   ├── store/                 snapshot for the interface
│   ├── hud/                   sound, ruler, timeline, gate, hint, dock
│   ├── panels/                content cards and dialogs
│   ├── plain/                 plain mode pages
│   ├── content/               zod schemas, snapshot types, queries
│   ├── progression/           guest XP rules and levels (pure)
│   ├── visitor/               visitor sign-in: auth adapter, actions, session
│   ├── admin/                 Refine, lazy-loaded
│   ├── components/ui/         shadcn primitives
│   ├── i18n/                  en.json, vi.json
│   └── styles/                tokens.css (@theme), base.css
├── public/
│   ├── assets/                models, textures, audio, fonts, brand
│   ├── vendor/                draco, basis decoders
│   └── archive/               earlier site generations
├── assets-src/                source art; not bundled
├── supabase/                  migrations/, seed/, functions/
├── tests/                     mirrors src/, plus architecture/ and e2e/
└── scripts/                   verify, check-docs, check-commits, snapshot
```

## 2. Naming

- Folders and files: kebab-case. React components export PascalCase; hooks are `use-*.ts`.
- One public class or component per file; split files over 200 lines.
- Shaders: `*.vert.glsl` and `*.frag.glsl` next to the material that uses them.
- Assets: `<stage>-<subject>-<variant>.<ext>`.

## Known gaps

- v4 folders exist with `.gitkeep` placeholders only; no layer implementation files yet. `src/styles/` is not part of that placeholder tree.
- Split between `hud/` and `panels/` may collapse if panels stay few.
