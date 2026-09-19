# SEO

Status: Built (plain pre-render)

- Crawlers receive plain pages with the same content as the experience.
- Pre-render writes `sitemap.xml`, `robots.txt`, and `llms.txt` under `dist/`.
- `robots.txt` allows public pages and disallows `/admin` and `/archive`.
- Locale alternates for English and Vietnamese on every plain page and in the sitemap.
- JSON-LD: `Person` on home and about, `FAQPage` on home, `CreativeWork` or `VideoGame` on project pages.
- Open Graph fields (`og:title`, `og:description`, `og:url`, `og:locale`, `og:type`) and `theme-color` (`--color-ink` / `#14140f`) on each pre-rendered page.

## Known gaps

- No Open Graph image (`og:image`) yet.
- Per-featured-project social preview images not built.