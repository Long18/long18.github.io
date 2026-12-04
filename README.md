# long18.github.io — William's portfolio (v4)

Portfolio of Lê Nguyễn Thành Long (William), game engineer. You scroll through a short 3D story about the work. The same content is also available as plain, accessible pages. English and Vietnamese.

**Live:** https://long18.github.io

![The gate screen: a hand under frosted glass and the prompt Draw a circle](.github/media/press-start.jpg)

## What's inside

One scroll value drives the whole experience. Scrolling back plays it in reverse.

| | Screen | What it shows |
|---|---|---|
| ![Player screen](.github/media/player.jpg) | **Player** | Who I am, in a garden with hands, coins and falling petals |
| ![Shipped screen](.github/media/shipped.jpg) | **Shipped** | Work that reached people, on shards of breaking glass |
| | **Stack** | Daily tools, in a tunnel of flying papers |
| ![Timeline screen](.github/media/timeline.jpg) | **Timeline** | Studios and roles, year by year, over a clouded floor |
| ![Explore screen](.github/media/explore.jpg) | **Explore** | Every project as a floor of cards, with a map view and a list view; each card opens the project page |

The first screen is a gate: draw a circle to start.

Also in the same build:

- **Plain pages**: `/about`, `/projects/<slug>`, `/versions/`, and a Vietnamese copy under `/vi/`. They are prerendered static HTML that works without WebGL.
- **Earlier versions**: v1 to v3 of the site, kept as static copies under [`public/archive/`](public/archive/). Older Unity WebGL games live in [`public/Games/`](public/Games/).
- **Admin** at `/admin`: the owner edits projects, story text and the Explore map. Publishing rebuilds the site. Admin code is lazy-loaded and never ships in the public bundle.

## Stack

| Layer | Tools |
|---|---|
| App | Vite, React 19, TypeScript, Tailwind CSS 4, Zustand |
| 3D and motion | three.js (KTX2, Draco), GSAP |
| Data | Supabase (Postgres, Auth, Storage, Edge Functions); public pages read a content snapshot taken at build time |
| Admin | Refine, Radix UI |
| Tests | Vitest, Playwright with axe |
| Host | GitHub Pages through GitHub Actions |

The engine core (`src/engine/core`) is plain TypeScript with no three.js, React or DOM. Renderers and UI read its snapshot and send intents back. See [architecture](docs/foundation/architecture.md).

## Run it

```bash
pnpm install
```

```bash
pnpm dev
```

```bash
pnpm verify
```

`pnpm verify` runs type check, lint, tests, build, prerender and docs checks. Copy `.env.example` to `.env.local` for Supabase keys. Without them the site builds from the committed fallback content.

## Layout

```
src/
  engine/     core (scroll, timeline, gates), render, world sets, audio
  hud/        on-screen HUD over the experience
  plain/      accessible static pages
  admin/      lazy /admin editor
  content/    content schemas and build-time snapshot
supabase/     migrations, Edge Functions, seed
scripts/      build steps, checks (check-*), one-off data jobs (m3/)
docs/         decisions, features, design, operations
public/       static assets, archive of v1 to v3, Unity games
```

## For contributors and agents

Rules are in [`CLAUDE.md`](CLAUDE.md) (`AGENTS.md` links to it). The design contract is [`DESIGN.md`](DESIGN.md). Start the docs at [`docs/README.md`](docs/README.md). Every decision is in [`docs/decisions.md`](docs/decisions.md).

## Licence

Original code and content belong to the owner. Third-party assets and their status are listed in [`docs/assets/manifest.md`](docs/assets/manifest.md).
