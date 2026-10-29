# KHAN-Aroma website

Static site for **khan-aroma.com**: **Astro 7 + Tailwind 4**, content edited in
**Sveltia CMS**, deployed to **Cloudflare Workers** as static assets via
`wrangler`.

The 2026 revamp rebuilt the information architecture from the client's
positioning deck (`docs/KHAN_Website_Positioning_and_Content_Direction.pptx`):
a photo-led corporate site with a warm palette, the two-product-division
catalogue (KHAN Beverage / KHAN Food), the five-step customer journey, and a
new Clients page.

## Commands

| Command | Action |
| :-- | :-- |
| `npm install` | Install dependencies (Node >= 22.12) |
| `npm run dev` | Dev server on `localhost:4321` — per AGENTS.md use `astro dev --background` |
| `npm run build` | Build the static site to `./dist` |
| `npm run check` | Astro + TypeScript diagnostics |
| `npm run cms:audit` | Compare `public/admin/config.yml` with the content — fails on drift |
| `npm run seed:products` | Regenerate the product catalogue from `scripts/seed-products.mjs` |
| `npm run preview:worker` | Serve `./dist` through the real Workers runtime |
| `npm run deploy` | Build and deploy to Cloudflare Workers |
| `npm run media` / `npm run cutout` | Imagery helpers inherited from the first build |

## Structure

```text
public/
└── admin/                Sveltia CMS: index.html (pinned build) + config.yml
src/
├── content/
│   ├── schemas.ts        Zod schemas and inferred types for every block
│   ├── site/site.yaml    Brand, contact/WhatsApp, socials, clients, nav
│   ├── pages/{id,en}/    One file per page per locale — paired by Sveltia i18n
│   └── products/{id,en}/ One file per SKU per locale — filename is the slug
├── content.config.ts     Collections: `pages`, `products` and `site`
├── components/
│   ├── home/             HeroSlider
│   ├── sections/         Page bands (PageHero, ProductShowcase, Journey, …)
│   ├── layout/           TopBar, Header, MainNav, Footer
│   └── ui/               Button, CtaLink, Figure, Icon, ProductCard, …
├── i18n/ui.ts            Interface strings (non-editorial copy)
├── layouts/BaseLayout    Head, canonical, hreflang, OG image, scroll reveal
├── lib/                  media, whatsapp, cta, i18n, catalogue, product-lines
├── media/                Optimisable imagery (see conventions below)
├── pages/                Routes, Indonesian at the root and English under /en/
└── styles/global.css     Tailwind 4 `@theme` design tokens
docs/
├── CMS_GUIDE.md          Editor guide, OAuth setup, local workflow
└── KHAN_Website_…pptx    The client's positioning deck
```

## Routes

| Indonesian | English |
| :-- | :-- |
| `/` | `/en/` |
| `/tentang/` | `/en/about/` |
| `/produk/` + `/produk/[slug]/` | `/en/products/` + `/en/products/[slug]/` |
| `/experience-centre/` | `/en/experience-centre/` |
| `/maklon/` | `/en/maklon/` |
| `/reseller/` | `/en/reseller/` |
| `/klien/` | `/en/clients/` |
| `/kontak/` | `/en/contact/` |
| `/kebijakan-privasi/` | `/en/privacy/` |
| `/trasa/` (archived, footer only) | `/en/trasa/` |

## Content conventions

- **Locale files, paired by the CMS.** Pages live in
  `src/content/pages/{id,en}/` with the **same slug in both locales**; the CMS
  pairs them via `i18n` (`multiple_folders`, `locales: [id, en]`). Entry ids are
  `id/<page>` and `en/<page>`. Visible URLs still differ per locale
  (`/tentang/` ↔ `/en/about/`) because `src/lib/i18n.ts` owns that mapping.
- **Fields declare whether they translate.** Text is `i18n: true`; shared values
  (image paths, focal points, icons, order, tint, CTA type) are
  `i18n: duplicate`. `npm run cms:audit` fails when a page block, or a product
  slug, is missing in one locale.
- **The catalogue is its own collection.** One file per SKU per locale, so the
  filename is the slug. Everything that shows a product — the home showcase,
  the catalogue, a product page — reads it through `getCatalogue()`, so a SKU
  is declared once.
- **Detail pages are gated on copy.** A product gets a `/produk/[slug]/` page
  only when `summary` is filled. The other SKUs keep a card and a WhatsApp CTA,
  which is better than forty thin pages.
- **Taxonomy is the client's.** `division` (beverage/food) → `line` (Blended
  Powder, Tea-Based Powder, …) lives in `src/lib/product-lines.ts`. `range`
  keeps the retail grouping (Premium Powder, Premium Beans, Popping Boba) as a
  badge; those are names, so they are not translated.
- **T'RASA is archived, not deleted.** Its pages and six drinks still build and
  still answer their URLs, but it is out of the navigation and the home page
  (decision D1). The footer link is what keeps the route reachable.
- **Page bands are shared components.** A page is assembled from the blocks its
  YAML declares; `PageSections.astro` fixes the order. Adding a page is a YAML
  file, a thin route, and — if it uses a new block — one component.
- **Sveltia keeps unknown keys but cannot show them.** After touching
  `schemas.ts` or content, run `npm run cms:audit`.

## Design system

Warm-first tokens in `src/styles/global.css`: ivory canvas, white surfaces, a
warm ink ramp, KHAN gold as the accent, clay for KHAN Food and leaf for growth.
Montserrat (display, matching the wordmark) and Plus Jakarta Sans (UI) are
self-hosted through `@fontsource`, so there is no third-party font request.

Everything photographic goes through `src/components/ui/Figure.astro`, which
fixes a slot ratio (21/9, 16/9, 3/2, 4/3, 1/1, 4/5), sets `sizes`, and marks
only the first image eager. That is what keeps CLS at zero on a photo-heavy
page.

Twelve Pexels photographs supply the atmosphere and menu-inspiration slots
(home hero slide, audience card, two galleries, the reseller band and the
products hero). They are **not** facility or product photographs: the production
gallery and every product card still use KHAN's own assets. Photographers,
source URLs and the licence are recorded in `src/media/CREDITS.md`, and
`docs/MEDIA_BRIEF.md` is the shot list that replaces them.

## Deployment

`wrangler.jsonc` deploys `./dist` as Workers static assets with
`not_found_handling: "404-page"`. `public/_headers` sets security headers,
immutable caching for hashed assets, and `no-cache` + `noindex` for `/admin/`.
`public/_redirects` holds the legacy WordPress 301 map.

Suggested split: a `khan-aroma-staging` Worker for review and `khan-aroma` for
production behind the custom domain.

## Open items (placeholders in content)

- Reseller MOQ, margin and territory scheme; maklon MOQ and lead time.
- Halal certification wording — in progress, never stated as a claim.
- Shopee / Tokopedia URLs (disabled chips until they exist).
- Client logos — names render in type until SVG/PNG files are supplied.
- Bean and boba packshots; T'RASA booth photo; an Experience Centre session photo.
- "Keunggulan KHAN" caption — the value themes from CONTEXT.md §7.4 stand in.
- `base_url` is set to the deployed Worker
  (`sveltia-cms-auth.putra-m-tampubolon.workers.dev`). Some Indonesian ISPs
  hijack `*.workers.dev` DNS, which surfaces as a Chrome HSTS/TLS error at
  sign-in; move the Worker to a custom domain (e.g. `cms-auth.khan-aroma.com`)
  and update `base_url` + the GitHub OAuth callback. See
  `docs/CMS_GUIDE.md` §6. Also confirm the Worker's `ALLOWED_DOMAINS` is set —
  without it the OAuth popup will not hand the token back to the CMS.

