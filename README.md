# KHAN-Aroma website

Static rebuild of khan-aroma.com: **Astro 7 + Tailwind 4**, content edited in **PagesCMS**, deployed to **Cloudflare Workers** as static assets via `wrangler`. Replaces the current WordPress + Avada + WooCommerce site.

## Commands

| Command                                                  | Action                                                                              |
| :------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `npm install`                                            | Install dependencies (Node >= 22.12)                                                |
| `npm run dev`                                            | Dev server on `localhost:4321` — per AGENTS.md run it with `astro dev --background` |
| `npm run build`                                          | Build the static site to `./dist`                                                   |
| `npm run check`                                          | Astro + TypeScript diagnostics                                                      |
| `npm run preview:worker`                                 | Serve `./dist` through the real Workers runtime (`wrangler dev`)                    |
| `npm run deploy`                                         | Build and deploy to Cloudflare Workers                                              |
| `npm run media`                                          | Fetch and normalise borrowed WordPress imagery (`-- --force` to redo)               |
| `npm run cutout`                                         | Re-cut the hero pack cutouts (`scripts/cutout.py` + `.mjs`)                         |
| `astro dev status` / `astro dev stop` / `astro dev logs` | Manage the background dev server                                                    |

## Structure

```text
src/
├── content/
│   ├── schemas.ts        Zod schemas and inferred types for all content
│   ├── site/site.yaml    Brand, contact/WhatsApp numbers, socials, nav, marketplace links
│   └── pages/{id,en}/    Page singletons, one file per locale
├── content.config.ts     Collections: `pages` (glob) and `site`
├── components/
│   ├── home/             Hero, market router, product stage, flavour tabs
│   ├── layout/           Header, Footer
│   └── ui/               Button
├── i18n/ui.ts            Interface strings (non-editorial copy)
├── layouts/BaseLayout    Head, canonical, hreflang, OG, skip link
├── lib/                  media, whatsapp, cta, i18n, variants helpers
├── media/                Optimisable imagery (see conventions below)
├── pages/                Routes: /, /en/, /404, /preview/{hero,market}/*
└── styles/global.css     Tailwind 4 `@theme` design tokens
```

## Content and media conventions

- **Locale files, not inline translations.** Pages live at `src/content/pages/id/<page>.yaml` and `src/content/pages/en/<page>.yaml`; entry ids are `id/<page>` and `en/<page>`.
- **Images are referenced as `/media/...` strings** — the shape PagesCMS writes, e.g. `/media/products/mango-tea.png`. `src/lib/media.ts` maps those onto Astro asset imports so images are still optimised. An unknown path **fails the build** and lists the available assets.
- **Media folders:** `src/media/products`, `brand`, `facility`, `partners`, `trasa`, `markets`.
- **`src/media/markets/` holds stand-in hero art**, not the brand's own photography. See `src/media/markets/CREDITS.md` for the attribution and the shots still missing; it is deleted once real photographs land.
- **Pack cutouts.** The hero treats each pack as a physical object, so the packaging photos have their backgrounds removed and are normalised to 900px tall WebP under `src/media/products/cutout/`. Regenerate them with `npm run cutout`; the scripts expect a Python venv with `rembg[cpu]` (see `scripts/cutout.py` header) and write QA contact sheets next to the output for a visual check on white and magenta before committing.
- **The tagline is fixed.** The official Indonesian tagline appears verbatim in both locales.
- **No form backend.** Every inquiry CTA resolves to a prefilled `wa.me` deep link through `src/lib/cta.ts`; per-segment numbers live in `site.yaml`.

## Internationalisation

Indonesian is the default locale and lives at the root; English is prefixed at `/en/` (`prefixDefaultLocale: false`). `BaseLayout` emits canonical plus `id-ID`, `en` and `x-default` hreflang tags.

## Hero variant harness (temporary)

Two independent comparisons, both judged on a real phone:

**The market router** (the audience band under the headline) —

- `/preview/market/` — index of all treatments
- `/preview/market/bleed/` — photo fills the band, copy over it
- `/preview/market/split/` — copy beside the photo (the current default)
- `/preview/market/band/` — wide photo strip, copy underneath

**The pack shelf** (the six T’RASA packs) —

- `/preview/hero/` — index of all variants
- `/preview/hero/spotlight/` — larger active pack, neighbours receding
- `/preview/hero/shelf/` — six packs in a row, supermarket shelf read
- `/preview/hero/drift/` — wide spacing, one pack on stage at a time

These routes are `noindex`, excluded from the sitemap and blocked in `robots.txt`. Once a winner is chosen, `<Hero />` is hardcoded on `/` and the preview routes are deleted. Variants are real routes rather than query parameters because a prerendered page cannot vary by query string.

### How the two rails move

Both rails — the market router and the pack shelf — are driven by one controller, `src/lib/carousel.ts`. Each slide declares `data-step-count` (one step per photo), which is how a market's run is split evenly: `hero.marketCarousel.intervalMs: 9000` gives a three-shot market about three seconds a shot.

- **The router** advances on its own for its whole run, and each market cross-fades through its own `photos` as the run goes on.
- **The shelf** advances only where it has to: a phone, where six packs cannot fit on one screen (`canAdvance` is a scroll-width test, so a desktop shelf never rotates).
- **Only one at a time.** While more than half a screen of the router is still showing the shelf holds; scroll past and the shelf takes its turn. Off screen, neither runs.
- **Freeze, never reset.** Hover, keyboard focus and going off screen hold the clock where it is and resume from there. An explicit choice — a tab, an arrow key, a real mouse drag, the pause control — stops it for good, and the control beside the tabs offers to resume: resuming advances one step straight away, so the press visibly lands.
- The active tab carries a progress underline (`scaleX(var(--progress))`), and without JavaScript there is no rotation, no control and no underline to speak of.

## Deployment

`wrangler.jsonc` deploys `./dist` as Workers static assets with `not_found_handling: "404-page"`. `public/_headers` sets security headers and immutable caching for hashed assets; `public/_redirects` holds the legacy 301 map (still empty).

For CI, use Workers Builds or a GitHub Action with build `npm ci && npm run build` and deploy `npx wrangler deploy`. Suggested split: a `khan-aroma-staging` Worker for review and `khan-aroma` for production behind the custom domain at cutover.

## Open items (placeholders in content)

- Stand-in hero art: `src/media/markets/b2b-lab.webp` (see that folder's `CREDITS.md`, which also lists the landscape shots the router still wants)
- Shopee / Tokopedia store URLs (`site.yaml` → `marketplace`)
- Reseller MOQ, margin and programme terms; maklon MOQ wording
- Which WhatsApp number serves which segment (`site.yaml` → `contact.whatsapp`)
- Halal certification wording — the live site says "on proses", so it must not be stated as a claim
- Lychee Tea launch status (already listed among the six hero flavours)

## Not yet built

About, Maklon/B2B, Products (list plus 30 detail pages), T'RASA, Experience Centre, Reseller, Contact, Privacy; the full 301 redirect map; `.pages.yml` wiring for the hero block; DNS cutover.
