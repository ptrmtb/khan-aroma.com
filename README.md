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
│   ├── pages/{id,en}/    Page singletons, one file per locale
│   └── products/{id,en}/ One file per flavour, per locale — the filename is the slug
├── content.config.ts     Collections: `pages`, `products` and `site`
├── components/
│   ├── home/             Hero, market router, product stage, flavour tabs, T'RASA band
│   ├── sections/         Page bands reused across routes (see below)
│   ├── layout/           Header, Footer
│   └── ui/               Button, Flag, ProductCard
├── i18n/ui.ts            Interface strings (non-editorial copy)
├── layouts/BaseLayout    Head, canonical, hreflang, OG, skip link
├── lib/                  media, whatsapp, cta, i18n, catalogue, carousel helpers
├── media/                Optimisable imagery (see conventions below)
├── pages/                Routes: /, /en/, /404, /maklon/, /trasa/, /produk/[slug]/, /en/products/[slug]/
└── styles/global.css     Tailwind 4 `@theme` design tokens
```

## Content and media conventions

- **Locale files, not inline translations.** Pages live at `src/content/pages/id/<page>.yaml` and `src/content/pages/en/<page>.yaml`; entry ids are `id/<page>` and `en/<page>`.
- **The catalogue is its own collection.** One file per flavour per locale, so **the filename is the slug** — `src/content/products/id/dark-chocolate.yaml` → `/produk/dark-chocolate/`. Renaming that file changes the URL. Everything that shows a pack (the home shelf, the T'RASA band, the flavour grid, the product pages) reads it through `getCatalogue()` in `src/lib/catalogue.ts`, so a flavour is declared exactly once. Bands refer to flavours by `flavourSlugs`, never by copying their copy.
- **Page bands are shared components.** `src/components/sections/` holds the reusable blocks — `PageIntro`, `PointGrid`, `ProcessSteps`, `FaqList`, `ExperienceCentre`, `FlavourGrid`, `CatalogueGrid`, `ProductDetail`, `ClosingCta`. A page is assembled from whichever it needs, so adding a route is mostly content, not markup.
- **Images are referenced as `/media/...` strings** — the shape PagesCMS writes, e.g. `/media/products/mango-tea.png`. `src/lib/media.ts` maps those onto Astro asset imports so images are still optimised. An unknown path **fails the build** and lists the available assets.
- **Media folders:** `src/media/products`, `brand`, `facility`, `partners`, `trasa`, `markets`.
- **`src/media/markets/` holds stand-in hero art**, not the brand's own photography. See `src/media/markets/CREDITS.md` for the attribution and the shots still missing; it is deleted once real photographs land. If another slot needs a placeholder before the photo shoot, extend the `MANIFEST` in `scripts/media.mjs` the same way: openly-licensed files only (Wikimedia Commons CC0/CC BY, Unsplash, Pexels), filename kept stable so the real photograph drops in without touching content, and the attribution recorded in a `CREDITS.md` beside the folder.
- **Pack cutouts.** The hero treats each pack as a physical object, so the packaging photos have their backgrounds removed and are normalised to 900px tall WebP under `src/media/products/cutout/`. Regenerate them with `npm run cutout`; the scripts expect a Python venv with `rembg[cpu]` (see `scripts/cutout.py` header) and write QA contact sheets next to the output for a visual check on white and magenta before committing.
- **The tagline is fixed.** The official Indonesian tagline appears verbatim in both locales.
- **No form backend.** Every inquiry CTA resolves to a prefilled `wa.me` deep link through `src/lib/cta.ts`; per-segment numbers live in `site.yaml`. A CTA whose target does not exist yet uses `kind: "placeholder"`, which renders as a disabled chip with a note rather than a dead link.
- **Missing facts stay as placeholders.** Unconfirmed numbers (reseller MOQ, halal certificate wording) are marked with an explicit `PLACEHOLDER` or a `TODO(konfirmasi)` comment in the content file, never invented. Halal certification must not be stated as a claim until the certificate number and issuing body are approved.
- **The CMS mirrors the schemas.** `.pages.yml` maps every content file to editable fields. If you add a field to `src/content/schemas.ts`, add it there too or it will be invisible to editors. Note that the file has not been opened in the PagesCMS app yet.

## Internationalisation

Indonesian is the default locale and lives at the root; English is prefixed at `/en/` (`prefixDefaultLocale: false`). `BaseLayout` emits canonical plus `id-ID`, `en` and `x-default` hreflang tags.

## The home hero

The hero ships one treatment of each rail, both judged on a real phone:

- **The pack shelf** — the larger active pack with its neighbours receding, `--slide: 44% / 30% / 24%` across the three breakpoints.
- **The market router** — copy beside the photo, the only one of the three treatments that flatters the portrait phone photography we own.

The losing treatments were compared as real routes under `/preview/` and deleted once these two won. A comparison has to be a route rather than a query parameter, because a prerendered page cannot vary by query string.

### How the two rails move

Both rails — the market router and the pack shelf — are driven by one controller, `src/lib/carousel.ts`. Each slide declares `data-step-count` (one step per photo), which is how a market's run is split evenly: `hero.marketCarousel.intervalMs: 9000` gives a three-shot market about three seconds a shot.

- **The router** advances on its own for its whole run, and each market cross-fades through its own `photos` as the run goes on. A market with more than one photo also shows dots in its frame — inside it, so they work in every treatment — saying which shot is up; pressing one stops the rotation on that shot.
- **The shelf** advances only where it has to: a phone, where six packs cannot fit on one screen (`canAdvance` is a scroll-width test, so a desktop shelf never rotates).
- **Only one at a time.** While more than half a screen of the router is still showing the shelf holds; scroll past and the shelf takes its turn. Off screen, neither runs.
- **Held, never reset.** Keyboard focus and going off screen hold the clock where it is, and it resumes from there. A pointer resting on a rail deliberately does *not* hold it: a band that stopped ticking because the mouse happened to be over it read as broken. An explicit choice — a tab, a dot, an arrow key, a real mouse drag, the pause control — stops it for good, and the control offers to resume (resuming advances one step straight away, so the press visibly lands).
- **The control carries the progress**, as a gold arc around the pause/play button rather than a bar under a tab: `--progress` on the button, and a `pathLength="1"` circle whose dash length *is* that 0 → 1 number, so there is no arithmetic in CSS and no `stroke-dashoffset: calc(…)` to be mis-rendered. Paused, or without JavaScript, the arc is empty and the track alone reads as the button's border. Nothing else about the rails depends on script: both still swipe or scroll natively, the tabs keep their underlines, and the rotation simply never starts.
- **Dragging is a mouse gesture** — touch and pen keep the browser's own inertia, which is better than ours. A release commits to the next slide at a quarter of a slide's width **or** on a flick (0.5 px/ms, smoothed over the last few millimetres), clamped at either end; either way it glides there on the controller's own 360 ms ease-out. Native smooth scrolling cannot do that part: the rail's mandatory snap re-engages the instant the gesture ends and cancels the scroll it was asked for, which is why a released drag used to teleport. `data-dragging` therefore stays set through the glide, which suppresses snap until the rail has landed on the snap point — and is also what swaps the cursor (`public/cursors/`, see that folder's `CREDITS.md`; the fallbacks are `grab`/`grabbing`).
- **Reduced motion** is honoured everywhere: no rotation at all, settles that land instantly, no cross-fade between photos.

## Deployment

`wrangler.jsonc` deploys `./dist` as Workers static assets with `not_found_handling: "404-page"`. `public/_headers` sets security headers and immutable caching for hashed assets; `public/_redirects` holds the legacy 301 map (still empty).

For CI, use Workers Builds or a GitHub Action with build `npm ci && npm run build` and deploy `npx wrangler deploy`. Suggested split: a `khan-aroma-staging` Worker for review and `khan-aroma` for production behind the custom domain at cutover.

## Open items (placeholders in content)

- Stand-in hero art: `src/media/markets/b2b-lab.webp` (see that folder's `CREDITS.md`, which also lists the landscape shots the router still wants)
- Shopee / Tokopedia store URLs (`site.yaml` → `marketplace`) — rendered as disabled "Segera tersedia" chips until they exist
- Reseller MOQ, margin and programme terms; maklon MOQ wording — `/maklon/` carries an explicit `PLACEHOLDER` answer for the minimum order question
- Which WhatsApp number serves which segment (`site.yaml` → `contact.whatsapp`)
- Halal certification wording — the live site says "on proses", so it must not be stated as a claim. The FAQ answers are written as "in progress" and flagged for legal sign-off; every `pointGrid` is deliberately claim-free.
- "Keunggulan KHAN" copy — the home credibility row uses the value themes from CONTEXT.md §7.4 as a stand-in until the existing caption is supplied
- The Maklon production steps and the product taste/aroma copy are drafted from the material supplied; both are flagged `TODO(konfirmasi)` for the team to confirm
- The six legacy product slugs in `public/_redirects`; the remaining ~24 come from the WordPress export

## Not yet built

About (`/tentang/`), KHAN Experience Centre, Reseller, Contact and Privacy pages; the remaining 24 product detail pages; the rest of the 301 redirect map; DNS cutover. The header nav points "Maklon" and "Beli Produk" at real routes now, but "Reseller" still anchors into the home hero until that page exists.
