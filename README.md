# KHAN-Aroma website

Static rebuild of khan-aroma.com: **Astro 7 + Tailwind 4**, content edited in **PagesCMS**, deployed to **Cloudflare Workers** as static assets via `wrangler`. Replaces the current WordPress + Avada + WooCommerce site.

## Commands

| Command | Action |
| :------ | :----- |
| `npm install` | Install dependencies (Node >= 22.12) |
| `npm run dev` | Dev server on `localhost:4321` — per AGENTS.md run it with `astro dev --background` |
| `npm run build` | Build the static site to `./dist` |
| `npm run check` | Astro + TypeScript diagnostics |
| `npm run preview:worker` | Serve `./dist` through the real Workers runtime (`wrangler dev`) |
| `npm run deploy` | Build and deploy to Cloudflare Workers |
| `npm run media` | Fetch and normalise borrowed WordPress imagery (`-- --force` to redo) |
| `astro dev status` / `astro dev stop` / `astro dev logs` | Manage the background dev server |

## Structure

```text
src/
├── content/
│   ├── schemas.ts        Zod schemas and inferred types for all content
│   ├── site/site.yaml    Brand, contact/WhatsApp numbers, socials, nav, marketplace links
│   └── pages/{id,en}/    Page singletons, one file per locale
├── content.config.ts     Collections: `pages` (glob) and `site`
├── components/
│   ├── home/             Hero, audience switcher, panels, product rail
│   ├── layout/           Header, Footer
│   ├── ui/               Button, sticky CTA bar
│   └── dev/              Variant switcher (internal only)
├── i18n/ui.ts            Interface strings (non-editorial copy)
├── layouts/BaseLayout    Head, canonical, hreflang, OG, skip link
├── lib/                  media, whatsapp, cta, i18n, variants helpers
├── media/                Optimisable imagery (see conventions below)
├── pages/                Routes: /, /en/, /404, /preview/hero/*
└── styles/global.css     Tailwind 4 `@theme` design tokens
```

## Content and media conventions

- **Locale files, not inline translations.** Pages live at `src/content/pages/id/<page>.yaml` and `src/content/pages/en/<page>.yaml`; entry ids are `id/<page>` and `en/<page>`.
- **Images are referenced as `/media/...` strings** — the shape PagesCMS writes, e.g. `/media/products/mango-tea.png`. `src/lib/media.ts` maps those onto Astro asset imports so images are still optimised. An unknown path **fails the build** and lists the available assets.
- **Media folders:** `src/media/products`, `brand`, `facility`, `partners`, `trasa`.
- **The tagline is fixed.** The official Indonesian tagline appears verbatim in both locales.
- **No form backend.** Every inquiry CTA resolves to a prefilled `wa.me` deep link through `src/lib/cta.ts`; per-segment numbers live in `site.yaml`.

## Internationalisation

Indonesian is the default locale and lives at the root; English is prefixed at `/en/` (`prefixDefaultLocale: false`). `BaseLayout` emits canonical plus `id-ID`, `en` and `x-default` hreflang tags.

## Hero variant harness (temporary)

The hero currently ships in comparable variants so it can be judged on a real phone:

- `/preview/hero/` — index of all variants
- `/preview/hero/chips-split/` — A: audience chips swap panels, copy left / showcase right
- `/preview/hero/deck-split/` — B: swipeable snap deck of three panels
- `/preview/hero/chips-centered/` — C: centered composition over imagery
- `/preview/hero/chips-three/` — D: all three audiences side by side from 1280px

These routes are `noindex`, excluded from the sitemap and blocked in `robots.txt`. Once a winner is chosen, `<Hero />` is hardcoded on `/` and the preview routes plus `src/components/dev/` are deleted. Variants are real routes rather than query parameters because a prerendered page cannot vary by query string.

## Deployment

`wrangler.jsonc` deploys `./dist` as Workers static assets with `not_found_handling: "404-page"`. `public/_headers` sets security headers and immutable caching for hashed assets; `public/_redirects` holds the legacy 301 map (still empty).

For CI, use Workers Builds or a GitHub Action with build `npm ci && npm run build` and deploy `npx wrangler deploy`. Suggested split: a `khan-aroma-staging` Worker for review and `khan-aroma` for production behind the custom domain at cutover.

## Open items (placeholders in content)

- Shopee / Tokopedia store URLs (`site.yaml` → `marketplace`)
- Reseller MOQ, margin and programme terms; maklon MOQ wording
- Which WhatsApp number serves which segment (`site.yaml` → `contact.whatsapp`)
- Halal certification wording — the live site says "on proses", so it must not be stated as a claim
- Lychee Tea launch status (already listed among the six hero flavours)

## Not yet built

About, Maklon/B2B, Products (list plus 30 detail pages), T'RASA, Experience Centre, Reseller, Contact, Privacy; the full 301 redirect map; `.pages.yml` wiring for the hero block; DNS cutover.
