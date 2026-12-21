# KHAN-Aroma — Codebase Guide

> A map for developers joining this repo: **how the site is built, where things live, and which files a change touches.**
> Setup, CMS usage, deployment and troubleshooting are in [`README.md`](../README.md) — this document does not repeat them.

**TL;DR** — a statically generated, bilingual (ID/EN) Astro site. A marketer edits content in Sveltia CMS (`/admin`); the content is stored as files in this repo, validated by Zod at build time, rendered to plain HTML, indexed by Pagefind for search, and deployed to Cloudflare Workers as static assets. There is **no database, no API and no server-side runtime**.

## Contents

- [KHAN-Aroma — Codebase Guide](#khan-aroma--codebase-guide)
  - [Contents](#contents)
  - [1. What this project is](#1-what-this-project-is)
  - [2. The one diagram that explains everything](#2-the-one-diagram-that-explains-everything)
  - [3. Directory map](#3-directory-map)
    - ["I want to change X — where do I start?"](#i-want-to-change-x--where-do-i-start)
  - [4. Build and request lifecycle](#4-build-and-request-lifecycle)
  - [5. Routing and i18n](#5-routing-and-i18n)
  - [6. Content model](#6-content-model)
  - [7. Where does this string live?](#7-where-does-this-string-live)
  - [8. Rendering layers](#8-rendering-layers)
  - [9. Function map](#9-function-map)
  - [10. The client-side scripts](#10-the-client-side-scripts)
    - [10.1 Contact form flow](#101-contact-form-flow)
  - [11. Styling system](#11-styling-system)
  - [12. Guardrails, recipes and sharp edges](#12-guardrails-recipes-and-sharp-edges)
    - [12.1 Commands and what they protect](#121-commands-and-what-they-protect)
    - [12.2 Recipes](#122-recipes)
    - [12.3 First aid](#123-first-aid)
    - [12.4 Sharp edges (current state — do not copy the pattern)](#124-sharp-edges-current-state--do-not-copy-the-pattern)
    - [12.5 Glossary](#125-glossary)
    - [Keeping this file honest](#keeping-this-file-honest)

---

## 1. What this project is

| Layer | Choice | Why it matters to you |
| --- | --- | --- |
| Framework | Astro `^7.4.8` | Every page is a `.astro` file; everything renders to HTML at build time |
| Styling | Tailwind CSS `^4.3.5` + daisyUI `^5.7.50` | Tokens and house classes live in `src/styles/global.css`; theme name is `khan` |
| Content | Astro content collections (`astro:content` + `zod`) | Schemas in `src/content.config.ts` are the single source of truth |
| CMS | Sveltia (CDN bundle) | `/admin` loads `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js` at runtime; fields live in `public/admin/config.yml`. No local vendoring step, and the CDN URL is unpinned (§12.4 #9) |
| Search | Pagefind `^1.6.0` | Indexes `dist/` after the build; the search UI is a lazy-loaded script |
| Deploy | Cloudflare Workers + `wrangler ^4` | Static assets only — see `wrangler.jsonc` |
| Language | TypeScript `^5.9.3` strict | `pnpm check` (`astro check`) must stay at 0 errors |

**What it is *not*:** no React/Vue/Svelte, no SSR adapter, no i18n library, no state manager, no test suite. That is deliberate — see §12.

**Two facts that explain most of the codebase:**

1. **Content is files.** An editor clicking "Save" in `/admin` commits JSON/Markdown into `src/content/`. The build reads those files. Nothing is fetched at runtime.
2. **Copy is code, content is CMS.** Interface strings (buttons, labels, empty states, form text) live in `UI_COPY` in `src/i18n.ts`. Everything a marketer writes lives in `src/content/`. §7 is the rule of thumb for this.

---

## 2. The one diagram that explains everything

```mermaid
flowchart TD
  editor["Editor in /admin<br/>(Sveltia CMS)"] -->|"commit"| files["src/content/**<br/>JSON + Markdown bundles"]
  files --> schema["src/content.config.ts<br/>Zod schemas"]
  schema --> queries["src/lib/content.ts<br/>typed queries"]
  copy["src/i18n.ts<br/>UI_COPY + locale helpers"] --> queries
  queries --> pages["src/pages/[locale]/**<br/>getStaticPaths + render"]
  copy --> pages
  pages --> layout["src/layouts/BaseLayout.astro<br/>head, hreflang, JSON-LD, chrome"]
  layout --> dist["dist/<br/>static HTML + optimised images"]
  dist --> pagefind["Pagefind search index"]
  dist --> cdn["Cloudflare Workers<br/>static assets"]
```

Read it left to right: **edit → validate → query → render → publish**. Every section below zooms into one box of this diagram.

---

## 3. Directory map

```
khan-aroma.com/
├─ astro.config.mjs          site URL, i18n routing, redirects, sitemap filter, Tailwind plugin
├─ wrangler.jsonc            Cloudflare: serve ./dist, not_found_handling = 404-page
├─ tsconfig.json             strict mode + `@/*` → `src/*` path alias
├─ .env.example              UNSPLASH_* (seeding photos only) + SITE_URL
│
├─ public/
│  ├─ _redirects             production 302: / → /id/
│  └─ admin/
│     ├─ index.html          static shell that boots Sveltia from unpkg (not an Astro page, on purpose)
│     └─ config.yml          CMS field definitions — must mirror src/content.config.ts
│
├─ scripts/
│  ├─ check-media.mjs        pre-build: every image referenced by content exists on disk
│  ├─ check-links.mjs        post-build: every internal href/src resolves inside dist/
│  ├─ clean.mjs              deletes .astro, dist, node_modules/.astro, .wrangler
│  ├─ fetch-unsplash.mjs     seeds placeholder photos (pnpm seed:images)
│  └─ screenshot.mjs         visual-check helper
│
├─ src/
│  ├─ content.config.ts      Zod schemas: 7 collections + 6 singletons
│  ├─ i18n.ts                locale config, URL helpers, date formatting, UI_COPY
│  ├─ assets/brand/          logo (imported so Astro optimises it)
│  ├─ assets/media/          video clips (imported with ?url → hashed /_astro/ URL)
│  ├─ components/
│  │  ├─ layout/             Header, Footer, LanguageSwitcher, WhatsAppFab
│  │  ├─ sections/           page blocks: carousel, story, clients, products, catalogue nav, form…
│  │  ├─ cards/              ArticleCard, CategoryCard, ProductCard, RecipeCard
│  │  └─ ui/                 Icon, CarouselProgress, Breadcrumbs
│  ├─ content/               ← the CMS writes here (committed files)
│  │  ├─ departments|categories|products|recipes|articles/<slug>/index.<locale>.md + media next to it
│  │  ├─ clients/<slug>/index.<locale>.json                             + logo beside it
│  │  ├─ pages/*.<locale>.md                                            privacy, terms
│  │  └─ settings/*.<locale>.json                                       site, home, about, distributor, menu-development, contact
│  ├─ data/image-credits.json  Unsplash credit metadata for /credits
│  ├─ layouts/BaseLayout.astro document shell: head, SEO, chrome, JSON-LD
│  ├─ lib/
│  │  ├─ content.ts          content queries + catalogue graph + URL helpers
│  │  └─ seo.ts              JSON-LD builders (org, breadcrumb, product, recipe, article)
│  ├─ pages/                 routing only — see §5
│  ├─ scripts/               shared browser modules — see §10
│  │  ├─ page-lifecycle.ts   onPageLoad() setup/cleanup for ClientRouter
│  │  ├─ hover-dropdown.ts   animated <details> dropdown controller
│  │  └─ carousel-autoplay.ts rAF timer with 0–1 progress, used by the home carousel
│  └─ styles/global.css      Tailwind + daisyUI theme `khan`, tokens, house classes
│
└─ docs/codebase-guide.md    this file
```

### "I want to change X — where do I start?"

| I want to… | Start here |
| --- | --- |
| change a button label, aria text, empty state or form copy | `src/i18n.ts` → `UI_COPY` (§7) |
| change hero copy, products, recipes, articles, contact details | `/admin` (writes into `src/content/`) |
| add a field to a content type | `src/content.config.ts` **and** `public/admin/config.yml`, then the entry files |
| add or move a page | `src/pages/[locale]/` (§5); menu label lives in the CMS `nav` field |
| change colours, fonts, spacing | `src/styles/global.css` (§11) |
| change `<head>`, canonical URL, hreflang, Open Graph | `src/layouts/BaseLayout.astro` + `src/lib/seo.ts` |
| change sorting or filtering (e.g. newest first) | `src/lib/content.ts` |
| change URL shapes | `src/pages/**`, then the helpers in `src/i18n.ts`, then `astro.config.mjs` |

---

## 4. Build and request lifecycle

**Build time does all the work; the browser gets finished HTML.** That is the single most important idea in this repo — it is why there is no data fetching, no loading state and no API layer in the UI.

```mermaid
flowchart TD
  A["pnpm check<br/>astro check — types + schemas"] --> B["check-media.mjs<br/>every referenced image exists"]
  B --> C["astro build<br/>content sync → getStaticPaths → render → image optimisation"]
  C --> D[129 pages in dist/<br/>64 × id, 64 × en, /, /404]
  D --> E["pagefind --site dist<br/>search index"]
  E --> F["check-links.mjs<br/>no broken internal links"]
  F --> G["wrangler deploy<br/>Cloudflare static assets"]
```

In CI (`.github/workflows/deploy.yml`) these steps run in this order: `pnpm check` → `pnpm check:media` → `pnpm build` (which itself runs `check-media` + `astro build` + `pagefind`) → `pnpm check:links` → `wrangler deploy`. `SITE_URL` is injected from a repository variable and is what makes canonical/OG/sitemap URLs absolute.

| Happens at build time | Happens in the browser |
| --- | --- |
| Reading `src/content/**`, validating with Zod (a bad entry fails the build) | Header drawer toggle, carousel autoplay/dots |
| `getStaticPaths()` deciding which pages exist | Contact form validation + WhatsApp/mailto message building |
| Choosing image widths, generating AVIF/WebP (`astro:assets`) | Lazy-loading the Pagefind search UI |
| Computing JSON-LD, canonical + `hreflang` | — |
| Writing `sitemap-index.xml`, `robots.txt`, `404.html` | — |
| Building the Pagefind index | — |

---

## 5. Routing and i18n

Routing uses Astro file-based i18n in `astro.config.mjs` (`defaultLocale`, `locales`, `prefixDefaultLocale: true`, `trailingSlash: always`). Every real page lives under `src/pages/[locale]/`. A `redirects` entry maps `/` to `/id/` for dev/preview, and `public/_redirects` provides the production 302.

```ts
export function getStaticPaths() {
  return locales.map((locale) => ({ params: { locale } }));
}
```

Dynamic segments do the same for their collection (`[department]`, `[category]`, `[slug]`, `recipe/[slug]`, `[...page]`).

| File in `src/pages/` | URL per locale | Dynamic segments come from |
| --- | --- | --- |
| `[locale]/index.astro` | `/{locale}/` | — |
| `[locale]/about-us.astro` | `/{locale}/about-us/` | — |
| `[locale]/distributor-reseller.astro` | `/{locale}/distributor-reseller/` | — |
| `[locale]/oem-private-label-menu-development.astro` | `/{locale}/oem-private-label-menu-development/` | — |
| `[locale]/contact-us.astro` | `/{locale}/contact-us/` | — |
| `[locale]/credits.astro` | `/{locale}/credits/` (noindex) | — |
| `[locale]/search.astro` | `/{locale}/search/` (noindex) | — |
| `[locale]/[slug].astro` | `/{locale}/{slug}/` — legal pages | `pages` (`privacy-policy`, `terms`) |
| `[locale]/products/index.astro` | `/{locale}/products/` | — |
| `[locale]/products/[department]/index.astro` | `/{locale}/products/{department}/` | `departments` (2) |
| `[locale]/products/[department]/[category]/index.astro` | `/{locale}/products/{department}/{category}/` | `categories` (7, 1 hidden → 6 visible) |
| `[locale]/products/[department]/[category]/[slug]/index.astro` | `/{locale}/products/{department}/{category}/{slug}/` | `products` (31; 3 hidden, 6 upcoming → 22 detail pages) |
| `[locale]/recipes/index.astro` | `/{locale}/recipes/` | — |
| `[locale]/recipes/recipe/[slug].astro` | `/{locale}/recipes/recipe/{slug}/` | `recipes` (9) |
| `[locale]/articles/[...page].astro` | `/{locale}/articles/`, `…/articles/2/` | `articles` (8), 9 per page |
| `[locale]/articles/[slug].astro` | `/{locale}/articles/{slug}/` | `articles` (8) |
| `public/_redirects` | `/` — 302 → `/id/` | — |
| `404.astro` | `/404` — one file for the whole site | — |
| `robots.txt.ts` | `/robots.txt` — built from the real sitemap URL | — |

**Product URLs are hierarchical**: `/products/{department}/{category}/{slug}/`. Recipe detail remains `/recipes/recipe/{slug}/`. The root `/` is a real 302 from `public/_redirects`; the Astro `redirects` entry is the dev/preview fallback.

```mermaid
flowchart TD
  root(/ → 302) --> idLocale(/id/…)
  root --> enLocale(/en/…)
  gsp[getStaticPaths()] --> fixed[fixed routes × 2 locales]
  gsp --> dept[2 departments × 2]
  gsp --> cats[6 visible categories × 2]
  gsp --> prod[22 active detail pages × 2]
  gsp --> rec[9 recipes × 2]
  gsp --> art[8 articles × 2]
  gsp --> legal[2 legal pages × 2]
```

**The three helpers you will actually use** (`src/i18n.ts`):

| Helper | Purpose |
| --- | --- |
| `localeHref(locale, path)` | Builds `/{locale}/{path}` with the trailing slash the site uses. Never hand-concatenate `/${locale}/…`. |
| `switchHref(pathname, target)` | Same page in the other language: replaces the first path segment. Works because slugs are shared across locales — there is no per-route translation table. |
| `formatDate(date, locale)` | `12 Maret 2026` / `12 March 2026` via `Intl`, always UTC. |

`BaseLayout` emits `<html lang>` from `htmlLang`, `og:locale` from `ogLocale`, a canonical URL from `Astro.url.pathname`, one `hreflang` alternate per entry in `locales`, and `x-default` pointing at the first locale. **Adding a third locale is mostly a one-line change** in `LOCALE_CONFIG`, plus `content.config.ts`, the `astro.config.mjs` i18n/sitemap blocks, `public/admin/config.yml` (`i18n.locales`), and translated content. §12.2 lists the exact five places.

`/404` is a single root page (Cloudflare serves one `404.html`), so it renders in `defaultLocale` (`id`) with copy from `UI_COPY`.

---

## 6. Content model

Seven **collections** (many entries) and six **singletons** (one entry per locale), all declared in `src/content.config.ts` — the same schema the CMS mirrors in `public/admin/config.yml`.

**Entry bundles.** Collections store one folder per entry with both locales side by side:

```
src/content/products/taro-latte/
├─ index.en.md      ← frontmatter = the fields below, body = Markdown
├─ index.id.md
└─ cover.jpg        ← CMS uploads land here, next to the entry
```

That layout is why Astro's `image()` can optimise media at build time, and why `bundleLoader` in `content.config.ts` overrides `generateId`: Astro would otherwise derive the id from the folder name and `index.en.md` / `index.id.md` would collide. **Do not remove that override.**

`clients` uses the same bundle layout with JSON files (`index.<locale>.json`) because those entries are pure data. Media is stored beside them the same way, and `filename_template: "{{fields.name}}-logo"` names each upload after the client.

```mermaid
erDiagram
  DEPARTMENTS ||--o{ CATEGORIES : department
  CATEGORIES ||--o{ PRODUCTS : category
  PRODUCTS }o--o{ RECIPES : products
  DEPARTMENTS {
    string slug
    string title
  }
  CATEGORIES {
    string slug
    string department
    string title
  }
  PRODUCTS {
    string slug
    string category
    boolean featured
  }
  RECIPES {
    string slug
    string category
    boolean featured
  }
  ARTICLES {
    string slug
    string category
    date pubDate
  }
  PAGES {
    string slug
    string title
  }

| Collection | Entry path | Key fields | Sorted by |
| --- | --- | --- | --- |
| `departments` | `departments/<slug>/index.<locale>.md` | `slug`, `title`, `description`, `cover`, `coverAlt`, `order` | `order` |
| `categories` | `categories/<slug>/index.<locale>.md` | `slug`, `department`, `title`, `description`, `cover`, `coverAlt`, `icon`, `order` | `order` |
| `clients` | `clients/<slug>/index.<locale>.json` | `slug`, `name`, `logo` (optional), `order` | `order` |
| `products` | `products/<slug>/index.<locale>.md` | `slug`, `title`, `category`, `excerpt`, `characteristics`, `cover`, `coverAlt`, `gallery[]`, `highlights[]`, `specs[]`, `applications[]`, `composition[]`, `packaging`, `featured`, `hidden`, `upcoming`, `order`, `updatedDate`, `seo` | `order` |
| `recipes` | `recipes/<slug>/index.<locale>.md` | `slug`, `title`, `category`, `excerpt`, `cover`, `coverAlt`, `prepTime`, `servings`, `difficulty`, `ingredients[]`, `steps[]`, `products[]`, `tags[]`, `featured`, `order`, `seo` | `order` |
| `articles` | `articles/<slug>/index.<locale>.md` | `slug`, `title`, `excerpt`, `cover`, `coverAlt`, `category`, `author`, `pubDate`, `updatedDate`, `tags[]`, `featured`, `seo` | `pubDate` desc |
| `pages` | `pages/<slug>.<locale>.md` | `locale`, `slug`, `title`, `description`, `updatedDate` | `slug` |

| Singleton | File | Owns |
| --- | --- | --- |
| `siteSettings` | `settings/site.<locale>.json` | brand, contact details, socials, `nav` items |
| `homePage` | `settings/home.<locale>.json` | banners, story, video feature, business CTA, partner banner, promos, stats, `headings.clients` |
| `aboutPage` | `settings/about.<locale>.json` | hero, story paragraphs, `whyKhan` items, certifications, gallery |
| `distributorPage` | `settings/distributor.<locale>.json` | hero, intro paragraphs, partnership packages, benefits, closing, form heading |
| `menuDevelopmentPage` | `settings/menu-development.<locale>.json` | hero, intro paragraphs, Maklon benefits, Experience Center paragraphs, form heading |
| `contactPage` | `settings/contact.<locale>.json` | hero, offices, `formNote` |

**Relations are soft strings, not foreign keys.** `categories.department` must equal a `departments` slug, and `product.category` must equal a `categories` slug. `getCatalogue()` validates both chains at build time; a typo fails the build with the offending slug.

Four details that bite people:

- `recipes.category` is **free text** (a translated label); `articles.category` is an **enum** (`news | tips | trends | business`) — see §12 for the visible consequence.
- `optional()` fields must be **omitted**, not empty strings, which is why the CMS config sets `output: omit_empty_optional_fields: true`. Most arrays default to `[]`, so a new entry only needs its required fields.
- `check-media.mjs` scans every JSON/Markdown value for image-looking filenames and fails the build when the file is missing. That script — not a runtime fallback — is the media safety net.
- `categories.hidden` and `products.hidden` are "Hide from website" toggles in the CMS: `getCategories()` / `getProducts()` filter them (and products belonging to a hidden category) out of the catalogue, nav, home page and generated routes. The Syrup category and products Pure Matcha, Yoghurt, and Creamer are currently hidden.
- `products.upcoming` keeps a product visible in its category with a non-interactive “Coming Soon” card, but excludes it from detail routes, related products, featured products, and recipe product links. Six products are currently upcoming: Dark Chocolate, Milky Chocolate, Taro Latte, Coconut Candy, Jasmine Tea, and Peach Tea.
- `categories.icon` and `products.featured` are rendered in the new catalogue. Still unwired: `seo` (products/recipes/articles), `products.packaging`, and `products.updatedDate`. Read §12.4 #8 before adding a new field.

---

## 7. Where does this string live?

This is the rule that decides 90% of "where do I put this?" questions.

```mermaid
flowchart TD
  S["You are adding a visible string"] --> Q{"Must a marketer change it<br/>without a developer?"}
  Q -->|"yes — it is content"| CMS["src/content/**<br/>edited through /admin"]
  Q -->|"no — it is interface chrome"| CODE["UI_COPY in src/i18n.ts"]
  CODE --> T["'id' defines the shape — 'en' must match, or the type check fails"]
  CMS --> Z["Zod validates it at build time"]
```

**Content** (CMS): anything specific to this business — product names, descriptions, articles, office addresses, banner copy, section headings, menu labels.

**Interface copy** (`UI_COPY` in `src/i18n.ts`): anything that would still exist on a different site — button labels, aria labels, empty states, pagination, 404 text, the contact form's labels/validation messages.

| Group | Holds |
| --- | --- |
| `cta` | `contact`, `whatsapp`, `viewAll`, `readMore`, `viewDetails`, `requestSample`, `viewCatalog`, `learnMore` |
| `footer` | `legal`, `contactHeading`, `credits`, `explore`, `location`, `openMaps` |
| `listings` | `products`, `recipes`, `articles` — each `{ title, description }` |
| `form` | contact form heading, description, buttons, consent, validation, labels |
| `ui.nav` | `home`, `search`, `menu` |
| `ui.a11y` | skip link, language switch, carousel controls, story-card flip, pagination landmark, breadcrumb label |
| `ui.states` | empty states for departments / products / recipes / articles |
| `ui.search` | search title, description, placeholder, loading, no results |
| `ui.pagination` | `prev`, `next` |
| `ui.labels` | departments, all departments, categories, all categories, products, featured, products used, address, contact channels, updated, serving suggestion, composition, ingredients, steps, explore more |
| `ui.notFound` | 404 title, description, CTA |
| `ui.credits` | photo credits title, description |

**How it is wired.** `copyId` is the Indonesian object and it *is* the type: `UI_COPY: Record<Locale, typeof copyId>`. Add a key for `id` and forget `en` → `pnpm check` fails. That replaces the old runtime fallback chain (deleted on purpose).

**How components read it.** One accessor, `getSiteCopy(locale)` in `src/lib/content.ts`:

```ts
const copy = await getSiteCopy(locale);
copy.cta.whatsapp        // "Chat WhatsApp" / "Chat on WhatsApp"
copy.ui.states.recipesEmpty
copy.form.labels.phone
copy.nav                 // ← from the CMS (siteSettings.nav)
copy.brand               // ← from the CMS (siteSettings.brandName)
```

It is `async` only because it also reads `brand` + `nav` from the CMS; `getCollection` is cached, so calling it from several components costs nothing.

**Adding a string — three steps:** add the key to `copyId` → add the same key to `en` → use `copy.<group>.<key>`. Never add a `locale === 'id' ? …` ternary for a *new* string.

---

## 8. Rendering layers

Every page is wrapped by one layout; the layout owns `<head>`, chrome and accessibility plumbing, the page owns content.

```mermaid
flowchart TD
  BL["BaseLayout.astro"] --> HEAD["head: title, canonical, hreflang, OG, JSON-LD"]
  BL --> H["Header.astro"]
  BL --> SLOT["slot = the page"]
  BL --> F["Footer.astro"]
  BL --> WA["WhatsAppFab.astro"]
  H --> LS["LanguageSwitcher.astro"]
  SLOT --> HOME["home section stack"]
  SLOT --> CAT["catalogue + detail pages"]
  HOME --> CARDS["ProductCard / RecipeCard / ArticleCard"]
  CAT --> CARDS
  CARDS --> IMG["Image (astro:assets)"]
  HOME --> ICON["Icon.astro"]
  CAT --> ICON
```

| Group | Components | Props you will touch |
| --- | --- | --- |
| Layout | `layout/Header`, `layout/Footer`, `layout/LanguageSwitcher`, `layout/WhatsAppFab` | `locale`, `currentPath` (header/switcher) |
| Sections | `HomeCarousel`, `StatsBand`, `OurClients`, `OurStory`, `OurProducts`, `PartnershipPackages`, `VideoFeature`, `GrowYourBusiness`, `PartnerWithUs`, `PromoRow`, `PageHeader`, `ContactForm` | Data comes from `homePage`/`contactPage`/`distributorPage`/`menuDevelopmentPage` singletons via props, e.g. `<OurStory locale story={home.data.story} />`; `OurProducts` receives the nested catalogue (`departments` with categories); `PartnershipPackages` renders the comparison cards from `distributorPage.packages`; `PartnerWithUs` is the contained split banner above `PromoRow` (`home.data.partner`); `VideoFeature` is the portrait 9:16 reel between `OurProducts` and `GrowYourBusiness` (`home.data.videoFeature`, poster via `image()` + `getImage`, clip imported from `src/assets/media/` with `preload="none"` + click-to-play) |
| Cards | `ArticleCard`, `ProductCard`, `RecipeCard` | `{ article \| product \| recipe, locale }` |
| UI | `Icon`, `CarouselProgress`, `Breadcrumbs` | `Icon`: `name`, `size`, `strokeWidth`, `class`, `label`. `CarouselProgress`: `variant`, `class`, default slot (the play/pause button). `Breadcrumbs`: `label`, `items`. |

House rules for these components:

- **Sections receive already-resolved data** — they never call `getCollection`. Only pages do (plus `Header` for `nav`/categories and `Footer` for legal pages).
- **Every image goes through `<Image>`** from `astro:assets` with explicit `widths` + `sizes`. There is no wrapper component any more (it was deleted: it only guarded an impossible state).
- **Every user-visible string comes from `copy`**, never a literal — except the known inline exceptions listed in §12.
- `Icon` is an inline SVG map: add a key to the `paths` object and use `<Icon name="my-icon" />`. Unknown names fall back to `sparkles`.

---

## 9. Function map

```mermaid
flowchart LR
  GC["getCollection (astro:content)"] --> SG["singleton getters"]
  GC --> LQ["list queries"]
  LQ --> FR["getFeaturedRecipes"]
  SG --> SC["getSiteCopy"]
  UI["UI_COPY"] --> SC
  SG --> PAGES["pages + chrome components"]
  LQ --> PAGES
  FR --> PAGES
  SEO["seo.ts builders"] --> BL["BaseLayout jsonLd prop"]
```

`src/lib/content.ts` — the only module that talks to the content layer:

| Function | Returns / does | Used by |
| --- | --- | --- |
| `getSiteSettings`, `getHomePage`, `getAboutPage`, `getDistributorPage`, `getMenuDevelopmentPage`, `getContactPage` | One singleton entry per locale; **throws** if the file is missing | pages, `Header`, `Footer`, `WhatsAppFab` |
| `getDepartments`, `getCategories`, `getProducts`, `getRecipes`, `getClients` | Entries of one locale, sorted by `order` | catalogue pages, `Header`, detail pages, home |
| `getCatalogue(locale)` | Departments with nested categories and products; validates both soft references and **throws** on a broken slug | products index, department/category/product pages |
| `getCatalogueNav(locale)` | Departments with categories only, for navigation | `Header`, `CatalogueNav` |
| `getFeaturedProducts(locale, limit)` | Featured products, or the first products when none are featured | products index |
| `locateProduct(catalogue, slug)` | Finds `{ department, category, product }` for recipe links and related items | product detail, recipe detail |
| `departmentPath`, `categoryPath`, `productPath` | Hierarchical catalogue URL builders | every catalogue component |
| `getArticles` | Entries of one locale, newest first | articles pages, home |
| `getFeaturedRecipes(locale, limit)` | Featured recipes, or the newest ones when none are featured | home |
| `getLegalPages`, `getLegalPage(locale, slug)` | Legal pages for the footer and `[slug].astro` | `Footer`, `[slug].astro` |
| `getSiteCopy(locale)` | `{ brand, nav, ...UI_COPY[locale] }` | every page and chrome component |
| `normalisePhone(value)` | Digits only with a leading `0` rewritten to `62` — the primitive behind the two link helpers | `whatsappLink`, `telLink` |
| `whatsappLink(number, message?)`, `telLink(number)` | `wa.me` / `tel:` URLs with digits normalised (`08…` → `628…`) | header, footer, contact, detail pages |
| `navLabel(nav, href, fallback?)` | Label for a nav entry by href | footer, breadcrumbs, 404 |
| `socialIcon(platform)` | Maps a social platform to an icon name, else `globe` | `Footer`, contact page |

`src/lib/seo.ts` — pure functions returning JSON-LD objects, passed to `BaseLayout` as `jsonLd={[...]}`:

| Function | Produces |
| --- | --- |
| `absoluteUrl(path, site)`, `imageUrl(image, site)` | Absolute URLs for OG/sitemap-safe metadata |
| `organizationJsonLd(settings, site, logoUrl)` | `Organization` (home page) |
| `breadcrumbJsonLd(items, site)` | `BreadcrumbList` (detail, article, legal pages) |
| `productJsonLd(product, site, brand, categoryName, url)` | `Product` |
| `recipeJsonLd(recipe, site)` | `Recipe` |
| `articleJsonLd(article, site, authorName)` | `Article` |

`src/i18n.ts` — locale metadata and copy, described in §5 and §7.

---

## 10. The client-side scripts

Everything else on the site is static HTML. These scripts degrade gracefully: DOM-touching entrypoints register through the shared `onPageLoad()` lifecycle so they survive `<ClientRouter />` navigation, and helper modules (like the carousel timer) are imported by them.

| Script | Lives in | Does | Notes |
| --- | --- | --- | --- |
| Page lifecycle | `scripts/page-lifecycle.ts` | Runs setup on `astro:page-load`, cleans up on `astro:before-swap` | Required because bundled Astro scripts execute only once |
| Shared carousel timer | `scripts/carousel-autoplay.ts` | `createCarouselAutoplay()` → `start`/`pause`/`reset`/`destroy`, reports 0–1 progress | Used by the home carousel; pausing freezes the remaining time instead of restarting |
| Header + dropdowns | `layout/Header.astro`, `scripts/hover-dropdown.ts` | Mobile panel, hover/click dropdowns, animated close, outside-click and Escape handling | Dropdowns use `<details>` plus `data-dropdown-state="closing"` for the exit animation |
| Home carousel | `sections/HomeCarousel.astro` | Scroll-snap track, dot sync, autoplay countdown ring (`CarouselProgress`) and pause/play toggle | 6 s per slide; starts **paused** when `prefers-reduced-motion: reduce`; pauses on hover, focus, touch and while off-screen |
| Contact form | `sections/ContactForm.astro` | Validates, builds a message, opens WhatsApp or email, or copies to clipboard | No backend — nothing is stored (§10.1) |
| Search | `pages/[locale]/search.astro` | Lazily imports Pagefind UI and styles it with CSS variables | The index only exists after `pnpm build`; in `pnpm dev` it shows a “run the build first” note |

`<script>` (no attribute) is bundled and deferred by Astro — that is what these use. `<script is:inline>` is only used in `BaseLayout` for the one-liner that marks the document as JS-capable.

**View-transition rule:** any new component script that queries the DOM or adds document/window listeners must use `onPageLoad()` from `src/scripts/page-lifecycle.ts`. Returning a cleanup function is how timers, observers and `AbortController` listeners are removed before the next swap.

### 10.1 Contact form flow

```mermaid
sequenceDiagram
  actor V as Visitor
  participant F as ContactForm page
  participant S as ContactForm script
  participant W as WhatsApp
  participant M as Email client
  V->>F: fill fields, submit
  F->>S: submit event (preventDefault)
  S->>S: reportValidity()
  S->>S: buildMessage() from data-label-greeting + values
  S->>S: normalise number (08… → 628…)
  S->>W: location = wa.me/<digits>?text=<message>
  Note over S,M: the mailto and copy targets are updated with the same message
  S-->>M: mailto:…?subject=…&body=…
  S-->>V: "Copy message" → clipboard, label flips for 2s
```

Two things to keep in mind when editing it: the greeting and `data-lang` come from the server (`data-*` attributes), and **the field labels used to build the message are currently a second, hardcoded copy** of `UI_COPY.form.labels` inside the script (§12).

---

## 11. Styling system

One stylesheet, `src/styles/global.css`, does four things:

1. **Loads Tailwind** (`@import 'tailwindcss'`) and daisyUI with a custom theme named `khan` (`themes: khan --default`; `<html data-theme="khan">`).
2. **Defines design tokens** in `@theme`: `--color-gold-50…900`, `--color-ink`, `--color-ink-soft`, `--color-hairline`, `--color-tint`, `--shadow-soft`, `--shadow-lift`, and the Montserrat font stack. Changing the brand colour means changing `gold-*` here — not hunting through components.
3. **Sets base behaviour**: focus-visible ring, selection colour, `text-wrap: balance` on headings, and a global reduced-motion override.
4. **Registers the house classes** you are expected to reuse:

| Class | Use it for |
| --- | --- |
| `container-page` | The 1232px page gutter — every section content block |
| `section` / `section-tight` | Vertical rhythm between sections (margin, not padding) |
| `heading-section`, `body-copy`, `eyebrow`, `eyebrow-inverse` | Type scale for section headings, paragraphs, small caps labels (the inverse variant sits on dark imagery) |
| `btn-dark`, `link-more` | The two primary link/button styles from the design |
| `image-box`, `tile-label` | Product/logo tiles with hairline border and uppercase caption |
| `hairline` | The 1px `#EAEAEA` divider colour used across the design |
| `prose-khan` | Markdown rendered by `<Content />` (articles, recipes, legal pages) |

**Rule of thumb:** compose with Tailwind utilities for layout, but reach for a house class when the same 6-utility combination appears a third time. Arbitrary values (`text-[13px]`) are already everywhere for one-off sizes — that is accepted; inventing a second design system is not.

The same stylesheet owns the state styling for the interactive components: `[data-hover-dropdown]` open/close animations (header mega menu and language switcher) and `[data-carousel-progress]` ring states (`running` / `waiting` / `paused`).

The `[data-hover-dropdown]` rules are deliberately **unlayered**. daisyUI 5 emits `.dropdown .dropdown-content` inside `@layer utilities → daisyui.*`, and cascade layer order outranks selector specificity, so the same rules inside `@layer components` lose silently and the panel snaps/translates on hover-out. Keep that block out of any `@layer`, and keep `CLOSE_DELAY` in `scripts/hover-dropdown.ts` equal to its `transition` duration (140ms).

Header, footer, stats band, story card and catalogue sections use daisyUI components directly (`navbar`, `dropdown`, `footer`, `stats`, `swap`, `hover-3d`, `carousel`). Do not recreate those with custom CSS.

---

## 12. Guardrails, recipes and sharp edges

### 12.1 Commands and what they protect

| Command | Does | Run it when |
| --- | --- | --- |
| `pnpm dev` | `astro dev` | daily work |
| `pnpm dev:clean` | `clean` + `dev` | the dev server shows stale content/images |
| `pnpm check` | `astro check` — types, schemas, `.astro` diagnostics | before every push (CI runs it first) |
| `pnpm check:media` | Fails if a content file references a missing image | after touching content/media |
| `pnpm build` | `check-media` → `astro build` → `pagefind` | before every push |
| `pnpm check:links` | Fails if an internal `href`/`src` doesn't resolve in `dist/` | after `pnpm build` (CI runs it) |
| `pnpm clean` | Deletes `.astro`, `dist`, `node_modules/.astro`, `.wrangler` | after pulling content/schema changes |
| `pnpm seed:images` | Re-downloads Unsplash placeholders (needs `.env`) | fresh clone / lost media |
| `pnpm deploy` | `build` + `wrangler deploy` | release |

Non-negotiable house rules:

1. **`pnpm check` must stay at 0 errors.** It is the only thing that proves `UI_COPY` has every locale and every `.astro` prop type-checks.
2. **Schema changes move together**: `src/content.config.ts` *and* `public/admin/config.yml` *and* the existing entry files. A field in one place only is the classic silent bug here — the current drift is listed in §12.4 #8.
3. **Media belongs inside entry bundles** (`src/content/<collection>/<slug>/`), never in `public/`. That is what lets Astro optimise it.
4. **`SITE_URL` must be set** wherever you build for real (CI variable), or canonical/OG/sitemap URLs point at the placeholder origin.

### 12.2 Recipes

**Add an interface string**

1. Add the key to `copyId` in `src/i18n.ts`.
2. Add the same key to `en` (TypeScript will tell you if you forget).
3. Use `copy.<group>.<key>` in the component.

**Add a field to a content type**

1. `src/content.config.ts` — extend the Zod schema (`.optional()` or `.default()` for non-breaking changes).
2. `public/admin/config.yml` — add the matching widget so editors can fill it.
3. Existing entries: add the value, or rely on the default.
4. Consume it in the page/component that renders that entry.

**Add a page**

1. Create `src/pages/[locale]/my-page.astro`.
2. Export `getStaticPaths()` (copy the two-liner from a sibling), read `const locale = Astro.params.locale as Locale`.
3. Wrap the content in `<BaseLayout locale title description>`.
4. If it belongs in the menu, add it to the `nav` list in the CMS (Site Settings) — and give it a `copy` entry if the title is chrome rather than content.

**Add an icon**

1. Add a `name: '<svg markup>'` entry to the `paths` map in `src/components/ui/Icon.astro`.
2. Use `<Icon name="my-icon" size={16} />`. Unknown names silently fall back to `sparkles`.

**Add a locale** (rare — five places, all validated by `pnpm check`)

1. `src/i18n.ts` → `LOCALE_CONFIG` (label, `htmlLang`, `ogLocale`, `dateLocale`) **and** `copyId`-matching entry in `UI_COPY` (required — the type enforces it).
2. `astro.config.mjs` → `i18n.locales` + sitemap `i18n.locales`.
3. `src/content.config.ts` → `LOCALES`.
4. `public/admin/config.yml` → `i18n.locales`.
5. Content files: `<slug>/index.<new-locale>.md` and `settings/*.<new-locale>.json`.

### 12.3 First aid

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `ImageNotFound` / `LocalImageUsedWrongly` | Stale content-layer cache (long-running dev server while content/media changed) | `pnpm clean` then `pnpm dev` |
| `astro check` error inside `UI_COPY` | A key exists in `id` but not in `en` (or the other way round) | Add the missing key — the type is the spec |
| An editor changes a field and nothing happens | `config.yml` and `content.config.ts` disagree (this happened with the contact fields — fixed) | Make both match the JSON shape |
| Old product URL returns 404 | Catalogue URLs are now `/products/{department}/{category}/{slug}/`; retired product pages are not redirected | Add an `astro.config.mjs` redirect from the old slug if that URL was indexed |
| Search returns nothing in `pnpm dev` | Pagefind index is a build artifact | `pnpm build`, then test `dist/` |
| A page is missing from the sitemap | The sitemap filter excludes `/`, `/admin`, `/search/`, `/credits/`, `/404/` on purpose | Edit the `filter` in `astro.config.mjs` if that is wrong |
| `/admin` is blank or never boots | The shell loads Sveltia from unpkg; offline, CSP-blocked or CDN-outage environments fail | Pin the URL to a version (`…/@sveltia/cms@0.262.1/dist/sveltia-cms.js`) or self-host the bundle |

### 12.4 Sharp edges (current state — do not copy the pattern)

| # | What | Where | Next time you touch it |
| --- | --- | --- | --- |
| 1 | ~20 strings are still inline `locale === 'id' ? …` instead of living in `UI_COPY` (WhatsApp intents, form placeholders, credits note, Pagefind translations, mail subject) | `Header`, `WhatsAppFab`, `contact-us`, `business`, `articles/[slug]`, `products/[department]/[category]/[slug]`, `recipes/recipe/[slug]`, `credits`, `ContactForm`, `search` | Move them into a `UI_COPY` group (e.g. `wa`, `form.placeholders`) and delete the ternary |
| 2 | The contact form builds its WhatsApp message with a **second hardcoded copy** of the field labels | `ContactForm.astro` script (`labels` array) | Pass them as `data-label-*` attributes from `copy.form.labels` |
| 3 | `articles.category` is an enum rendered raw, so Indonesian articles show `TIPS` / `NEWS` in English | `articles/[slug].astro`, `ArticleCard.astro` | Map the enum to a label in `UI_COPY` |
| 4 | Scroll-reveal is **inert**: the layout runs an IntersectionObserver over `.reveal`, no component uses that class, and `global.css` defines `.reveal { opacity: 1 }` | `BaseLayout.astro`, `global.css` | Either delete the script + the no-op rule together, or implement the hidden→visible CSS |
| 5 | Catalogue lookups now throw on a missing department/category/product instead of redirecting to a route that may not exist | `getCatalogue()`, department/category/product pages | Keep the integrity checks; they turn broken soft references into build failures |
| 6 | The catalogue sidebar and breadcrumbs are shared components | `components/sections/CatalogueNav.astro`, `components/ui/Breadcrumbs.astro` | Reuse them for any new catalogue page |
| 7 | `Icon.astro` ships ~16 statically unused icons (the social/`globe` names are used dynamically via `socialIcon()`, and `sparkles` is the fallback) | `components/ui/Icon.astro` | Harmless palette — just don't add more without using them |
| 8 | Still unwired: `seo` on products/recipes/articles, `products.packaging`, `products.updatedDate`; `categories.icon` and `products.featured` are now rendered | `content.config.ts`, `public/admin/config.yml` | Either wire each field into a page and the CMS config, or delete it from the schema |
| 9 | `/admin` loads an **unpinned** Sveltia bundle from unpkg; `@sveltia/cms` is no longer a dependency and `copy-cms.mjs` was removed | `public/admin/index.html` | Pin the URL to an exact version or self-host the bundle when reproducibility matters |

Only articles paginate (9 per page); products and recipes render everything. That is currently intentional for small catalogues — revisit if a catalogue grows.

### 12.5 Glossary

| Term | Meaning here |
| --- | --- |
| **Collection** | A folder of entries validated by one Zod schema (`departments`, `categories`, `products`, `recipes`, `articles`, `clients`, `pages`) |
| **Singleton** | A collection with exactly one entry per locale (`site`, `home`, `about`, `distributor`, `menu-development`, `contact`) |
| **Entry bundle** | `<slug>/index.<locale>.md` plus its media, stored together so `image()` can optimise it |
| **Department** | Top level of the catalogue (`khan-beverage`, `khan-food`); categories reference it |
| **Category** | Middle level of the catalogue; products reference it |
| **Soft reference** | A slug stored as a plain string (`category.department`, `product.category`, `recipe.products[]`), validated by `getCatalogue()` rather than Zod |
| **`getStaticPaths`** | The Astro hook that decides which URLs a dynamic page produces — this is where `locales`/collections become pages |
| **`ImageMetadata`** | What `image()` returns; it is what `<Image>` needs (no string paths at render time) |
| **Locale prefix** | `/{locale}/` on every URL, including the default one |
| **Pagefind** | Static search: it indexes `dist/` after the build and is loaded lazily on `/{locale}/search/` |
| **Sveltia** | The Git-based CMS at `/admin`; its fields are defined in `public/admin/config.yml` |
| **JSON-LD** | Structured data (`schema.org`) emitted by `BaseLayout` from `seo.ts` builders |
| **House class** | A reusable class from `global.css` (`container-page`, `btn-dark`, `prose-khan`, …) |

### Keeping this file honest

If you change the folder layout, add a collection, or move a block between chrome and content, update the matching diagram/table in the same PR. The document is deliberately table-heavy so that updating it costs one line — an out-of-date map is worse than no map.







