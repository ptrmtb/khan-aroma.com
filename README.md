# KHAN-Aroma — Beverages Powder

Bilingual (Bahasa Indonesia / English) marketing site for **KHAN-Aroma**, built as a
fully static site with Astro, daisyUI and Sveltia CMS.

- **Framework:** Astro 7 (static output, zero client framework)
- **UI:** Tailwind CSS 4 + daisyUI 5 with a custom `khan` theme derived from the logo
- **Content:** Markdown/JSON content collections, edited through Sveltia CMS (`/admin`)
- **i18n:** `id` (default, at `/id/`) and `en` (at `/en/`)
- **Search:** Pagefind (built per language, no runtime JS elsewhere)
- **Deploy:** Cloudflare Workers static assets via Wrangler + GitHub Actions

> **New to the codebase?** Read [`docs/codebase-guide.md`](docs/codebase-guide.md) first — a guided tour with diagrams of the data flow, routing, content model and copy rules.

## Quick start

```bash
pnpm install
cp .env.example .env      # add your Unsplash keys + SITE_URL
pnpm dev                  # http://localhost:4321/id/
```

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Astro dev server |
| `pnpm build` | `check-media` → `astro build` → Pagefind index → `dist/` |
| `pnpm preview` | Serves the built `dist/` |
| `pnpm check` | `astro check` (TypeScript + template diagnostics) |
| `pnpm check:links` | Verifies every internal link in `dist/` resolves |
| `pnpm seed:images` | Downloads placeholder photos from Unsplash into the content bundles |
| `pnpm deploy` | `pnpm build` + `wrangler deploy` |

## Project structure

```
astro.config.mjs          site URL, i18n routing, sitemap, Tailwind plugin
wrangler.jsonc            Workers static-assets config (assets → ./dist)
src/content.config.ts     Content model (Zod schemas) shared with the CMS
src/content/
  departments/<slug>/index.{id,en}.md + cover.jpg
  categories/<slug>/index.{id,en}.md
  products/<slug>/index.{id,en}.md  + cover.jpg, gallery-*.jpg
  recipes/<slug>/index.{id,en}.md
  articles/<slug>/index.{id,en}.md
  clients/<slug>/index.{id,en}.json  "Our Clients" wall + <name>-logo.webp
  pages/privacy-policy.{id,en}.md   long-form legal pages
  settings/site.{id,en}.json        singleton: site-wide settings
  settings/home.{id,en}.json        singleton: homepage sections
  settings/about|distributor|menu-development|contact.{id,en}.json
src/i18n.ts               locales, locale-aware URLs, dates (one module)
src/lib/                  content + copy queries, SEO/JSON-LD helpers
src/pages/[locale]/…      all routes (locale is a static path segment)
public/admin/             Sveltia CMS shell + config.yml (not an Astro page)
scripts/                  image seeding, media/link checks, screenshot helper
```

### Localisation

- `defaultLocale` is `id`; every page lives at `/{locale}/…` (`prefixDefaultLocale: true`).
- Slugs are shared across languages (like the reference site), so the language
  switcher only swaps the first path segment — no per-route translation table.
- `/` is a real 302 redirect to `/id/` defined in `public/_redirects` (with an
  Astro `redirects` fallback for dev/preview). Browser language detection is not
  used; visitors switch language with the header switcher.
- Every page emits `hreflang` alternates and a canonical URL; the sitemap includes
  both locales.

**Code (one module, no custom framework):**

| Module | Responsibility |
| --- | --- |
| `src/i18n.ts` | `LOCALE_CONFIG` (label, `htmlLang`, `ogLocale`, `dateLocale`), `localeHref()` → `getRelativeLocaleUrl`, `switchHref()` → `pathHasLocale`, `formatDate()`, `UI_COPY` |
| `src/lib/content.ts` | Content queries plus `getSiteCopy()` → brand + nav from the CMS, all other copy from `UI_COPY` |

Routing, `hreflang` alternates, canonical URLs and the sitemap all come from Astro's
built-in i18n. Every page also uses Astro's `<ClientRouter />`: the main content
fades between pages while the header and footer are swapped normally so locale and
active-nav state stay correct. Component scripts initialize on `astro:page-load` and
clean up on `astro:before-swap`.

**Interface copy lives in code** (`UI_COPY` in `src/i18n.ts`): button labels, footer
headings, listing titles, empty states, search text, 404 and photo-credits copy, plus
the whole contact form including its validation messages. The `id` object defines the
shape every locale has to match, so a missing translation is a type error instead of an
empty button.

**Content stays in the CMS**: products, recipes, articles, legal pages, hero and section
copy, contact details, socials and the main `nav` labels.

### Images

Media uploaded in Sveltia is always stored **next to the entry** (`media_folder: ''`,
`public_folder: ''`):

- folder collections (`products`, `categories`, `recipes`, `articles`) and `clients`
  keep media inside the entry bundle, e.g.
  `src/content/products/pure-matcha/cover.jpg`;
- singletons (`settings/*.json`) keep it beside the JSON in `src/content/settings/`.

The stored value is the bare filename, so Astro's `image()` helper resolves it
relative to the entry file and optimises it at build time (AVIF/WebP, responsive
`srcset`, explicit dimensions).

- CMS-side safety net: uploads are converted to WebP (max 2048 px, 5 MB limit).
- Upload content images through the field, **not** the Asset Library: the library has
  no entry context and writes to the repository root.
- Nothing is served from `public/uploads`; that folder intentionally does not exist.
- Video is a repository asset, not a CMS upload: Sveltia's 5 MB cap is below the
  size of a reel. Drop the mp4 in `src/assets/media/` and import it with `?url`
  (see `src/components/sections/VideoFeature.astro`) — Vite emits a hashed
  `/_astro/…` URL that `public/_headers` already marks immutable. The poster is a
  normal `image()` field in `src/content/settings/`.
- Placeholder photos come from Unsplash — see `pnpm seed:images` below.

## Sveltia CMS

The editor lives at `/admin/` and is served from `public/admin/index.html`
(a static file on purpose — Astro pages reload on file change and can interrupt saves).
That shell loads the CMS bundle from a CDN at runtime:

```html
<script src="https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js" type="module"></script>
```

There is no local vendoring step and `@sveltia/cms` is no longer a project dependency.
The trade-off is that the CDN URL is unpinned (it tracks the latest release) and `/admin`
needs network access. If you need a reproducible version, pin the URL
(`…/@sveltia/cms@0.262.1/dist/sveltia-cms.js`) or self-host the bundle in `public/admin/`.

### Collections

| Collection | Type | Notes |
| --- | --- | --- |
| Products | entry, i18n `multiple_files` | entry bundles with entry-relative media |
| Product categories | entry, i18n `multiple_files` | drives the catalogue filter and nav dropdown |
| Recipes | entry, i18n `multiple_files` | ingredients, steps, links to products |
| Articles | entry, i18n `multiple_files` | Markdown body, paginated archive |
| Clients | entry, i18n `multiple_files` | "Our Clients" wall; JSON bundles, logo named `<client-name>-logo.webp` |
| Legal pages | file collection | privacy policy & terms |
| **Singletons** | `singletons:` | `site`, `home`, `about`, `distributor`, `menu-development`, `contact` |

`output.omit_empty_optional_fields: true` is required because Astro's Zod
`.optional()` accepts missing keys, not empty values.

### Authentication (GitHub backend)

1. Create a GitHub OAuth app (callback URL = your auth worker, see step 2).
2. Deploy [`sveltia/sveltia-cms-auth`](https://github.com/sveltia/sveltia-cms-auth)
   to Cloudflare Workers, set `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` secrets,
   and allow the worker origin.
3. In `public/admin/config.yml` set `backend.repo` to your `owner/repo` and
   `backend.base_url` to the worker URL.
4. Editors sign in with GitHub and commit straight to `main`, which triggers the
   deploy workflow.

For local editing, uncomment `local_backend: true` and run
`npx @sveltia/cms-proxy-server` next to `pnpm dev`.

## Placeholder images (Unsplash)

```bash
pnpm seed:images                 # skip files that already exist
pnpm seed:images -- --force      # re-download everything
pnpm seed:images -- --track-downloads   # also ping the Unsplash download endpoint
```

The script groups targets into topic pools (one search request per topic), writes
photos into the owning content bundle and records attribution in
`src/data/image-credits.json`, which is rendered on `/id/credits/` and `/en/credits/`.
Demo Unsplash apps are limited to 50 API requests/hour — the script reports rate
limits clearly and is safe to re-run.

## Search

`pnpm build` runs `pagefind --site dist` after the Astro build:

- The index is split per `<html lang>` (Bahasa Indonesia gets stemming + UI strings).
- Only pages tagged `data-pagefind-body` are indexed (product, recipe and article
  detail pages), so navigation and the CMS never pollute results.
- `/id/search/` and `/en/search/` lazy-load the generated Pagefind UI; no search
  JavaScript ships on any other page.
- Search pages are `noindex`.

## Contact form

There is no backend: the form validates client-side, composes a pre-filled message
and hands off to **WhatsApp**, with a **mailto:** fallback and a copy-to-clipboard
option. WhatsApp number and email come from the `site` singleton.

## Deployment (Cloudflare Workers, static)

```bash
pnpm build
pnpm exec wrangler deploy
```

> First deploy: run `pnpm exec wrangler login` once, or set `CLOUDFLARE_API_TOKEN` with Workers Scripts and Routes write access.

`wrangler.jsonc` serves `./dist` as static assets with `not_found_handling: 404-page` and attaches the `staging.khan-aroma.com` custom domain via `routes`.
`public/_headers` sets long-lived caching for `_astro/*` and `noindex` for `/admin`.

CI (`.github/workflows/deploy.yml`) runs `pnpm check` → `pnpm build` →
`pnpm check:links` → `wrangler deploy` on every push to `main`.

Required repository configuration:

- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- Variable: `SITE_URL` (e.g. `https://khan-aroma.id`) — used for canonical URLs,
  `hreflang`, Open Graph and the sitemap.


## Design system

The layout, grids and type scale follow a classic Indonesian beverage-brand marketing
layout and were recreated with our brand palette. The header, footer, stats band,
story card and product listing use daisyUI components:

- **Header:** one-row `navbar` with a product mega menu, compact language dropdown and
  a mobile menu panel.
- **Footer:** dark daisyUI `footer` with four columns, socials and legal links.
- **Stats:** daisyUI `stats` with responsive vertical/horizontal layout.
- **Story card:** daisyUI `swap` card with two `hover-3d` faces (front/back),
  keyboard-toggleable.
- **Catalogue:** department sections with category cards; category pages use a 4-column product grid and a nested department/category rail.

| Token | Value |
| --- | --- |
| Container | `1232px`, 16px gutters (`.container-page`) |
| Section rhythm | `80px` desktop / `40px` mobile (`.section`) |
| Radius | `8px` |
| Type | Montserrat — h2 `32/48`, h3 `24/24`, body `15/26`, nav `12px` |
| Neutrals | ink `#191F1C`, muted `#5F5F5F`, hairlines `#EAEAEA` |
| Brand | gold `#EEBA2B` (primary), deep gold `#BC9C22`, tint `#FDF6E3` |

**Homepage order (reference + our extras):** banner carousel → stats band *(extra)* →
Our Clients logo wall → Our Story (+ certification row) → Our Products department sections →
Video feature (portrait reel) → Grow Your Business band with floating card → Partner With Us split banner →
three promo cards → recipes teaser *(extra)* → articles teaser *(extra)*.

**Inner pages:** compact `h1` + paragraph header (`PageHeader`), products index with a nested department/category rail and department sections, category pages with a 4-column product grid, product detail in three columns (gallery ∥ details + spec grid ∥ serving suggestion & composition card) followed by Explore More, recipes in a 4-column grid, articles in a 3-column grid.

### Routes

```
/  →  /id/ (302)                       /id/recipes/
/id/                                  /id/recipes/recipe/<slug>/
/id/about-us/                         /id/articles/  (+ /articles/<page>/)
/id/products/                         /id/articles/<slug>/
/id/products/<department>/            /id/distributor-reseller/  /id/oem-private-label-menu-development/  /id/contact-us/
/id/products/<department>/<category>/
/id/products/<department>/<category>/<slug>/
/id/privacy-policy/  /id/terms/        /id/credits/  /id/search/  /404
```

### Screenshot harness (dev only)

`scripts/screenshot.mjs` drives headless Chrome at 1440 / 768 / 390 to capture the
local build (and optionally a reference origin you provide) at the three breakpoints:

```bash
node scripts/screenshot.mjs --url http://localhost:4321/id/ --name our-home
REFERENCE_ORIGIN=https://your-reference.example node scripts/screenshot.mjs --reference home=/id/ --name our-home
# screenshots land in /tmp/khan-shots
```

## Troubleshooting

### `ImageNotFound: Could not find requested image …`

A content file references media that is not on disk (deleted locally, or the dev
server is holding a stale content cache). Diagnose and fix:

```bash
pnpm check:media                      # lists every missing reference + referrers
git checkout -- src/content           # restore committed media
pnpm seed:images                      # re-download missing placeholders (idempotent)
pnpm seed:images -- --only banner-1.jpg   # repair specific files only
rm -rf .astro node_modules/.astro && pnpm dev   # clear the content-layer cache
```

`pnpm check:media` also runs automatically as the first step of `pnpm build`, so a
missing asset fails fast with this guidance instead of a raw Vite stack trace.

### `LocalImageUsedWrongly: … it cannot be a string filepath`

Astro received `"banner-1.jpg"` instead of transformed image metadata. In practice
this is a **stale content-layer cache** (a long-running dev server that was alive
while content, schemas or media changed). Reset it:

```bash
pnpm clean       # removes .astro, node_modules/.astro, dist, .wrangler
pnpm dev         # or: pnpm dev:clean (clean + start in one step)
```

Content images are typed `ImageMetadata` by the `image()` schema helper, so a string
reference fails the build instead of rendering a broken image.

### Editing content locally (no GitHub OAuth needed)

Sveltia's local workflow uses the **File System Access API** — no proxy server, and
the `local_backend` option is ignored by Sveltia (unlike Decap CMS):

1. `pnpm dev` (any Astro dev server on `http://localhost:4321`).
2. Open **`http://localhost:4321/admin/index.html`** in Chrome, Edge or Brave.
3. Click **Work with Local Repository** and select the repository root (the folder
   containing `.git`).
4. Edits are written straight to `src/content/**`; commit/push with git as usual.

Firefox and Safari are not supported for the local workflow. GitHub sign-in
(`backend.repo` + `backend.base_url`) is only needed for editing the deployed site.

### CMS configuration validation

Sveltia refuses to start when the config is invalid and lists every problem on the
sign-in screen. To check it headlessly:

```bash
google-chrome --headless=new --virtual-time-budget=12000 \
  --dump-dom http://localhost:4321/admin/index.html \
  | grep -o "There are errors in the CMS configuration"
```

No output = config is valid.

## Notes & conventions

- **Adding a locale:** add one entry to `LOCALE_CONFIG` in `src/i18n.ts`, set
  `i18n.locales` in `astro.config.mjs`, add the `{{locale}}` content files and
  translate the `site` singleton's `ui` object (plus `nav`/`cta`/`footer`/`listings`)
  in the CMS. Routes, hreflang, sitemap and the language switcher all derive from those.
- **Adding a department or category:** create a bundle in `src/content/departments` or
  `src/content/categories`; set `categories.department` to the department slug and
  `products.category` to the category slug. `getCatalogue()` throws on broken references.
- **Adding a legal page:** add a file entry in `public/admin/config.yml` and
  `src/content/pages/<slug>.{id,en}.md`; it is routed by
  `src/pages/[locale]/[slug].astro`.
- **Why `generateId` in `src/content.config.ts`:** the glob loader would otherwise
  derive the id from the folder name for `index.*` files, making `index.id.md` and
  `index.en.md` collide (only one locale would survive).
- No user login, no accounts, no order history — the only authenticated surface is
  the CMS at `/admin/` (GitHub OAuth).
