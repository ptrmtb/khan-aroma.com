# KHAN-Aroma Website Copy Revamp — Context Document

**Document purpose:** Provide all strategic, brand, product, audience, and messaging context needed for an agentic AI to start or continue writing website copy for **KHAN-Aroma** and its sub-brand **T’RASA**.  
**Primary objective:** Clarify what KHAN-Aroma does and funnel visitors by audience segment: **B2B**, **B2C**, and **Reseller**.  
**Secondary objective:** Separate **T’RASA** as its own brand/product under KHAN-Aroma, distinct from KHAN-Aroma’s ingredient-solution business.

---

## 0a. 2026 revamp — status (supersedes §0 where they disagree)

**Updated 2026-10-27.** The site was rebuilt from
`docs/KHAN_Website_Positioning_and_Content_Direction.pptx`. What changed:

- **CMS is Sveltia, not Pages CMS.** Panel at `/admin/`, config at
  `public/admin/config.yml`, `.pages.yml` deleted. `npm run cms:audit` replaces
  `pages-audit.mjs`. Login needs the OAuth Worker described in
  `docs/CMS_GUIDE.md`; `base_url` already points at the deployed Worker.
- **i18n is now configured in the CMS**, not simulated with duplicate
  collections: `i18n: { structure: multiple_folders, locales: [id, en],
  default_locale: id }`. Pages share one slug per page across locales
  (`about`, `products`, `clients`, `contact`, `privacy` replaced the Indonesian
  file names; public URLs are unchanged), and products are one collection over
  `src/content/products/{id,en}`. Fields carry `i18n: true` or `duplicate`, and
  `npm run cms:audit` enforces block/SKU parity between locales.
- **New information architecture:** Home · Tentang · Produk (KHAN Beverage /
  KHAN Food) · Layanan (Experience Centre + Maklon/Private Label) · Kemitraan ·
  Klien (new `/klien/` ↔ `/en/clients/`) · Kontak. The customer journey
  (Discover → Explore → Develop → Produce → Grow) is a home band and a Maklon
  section, not a separate route.
- **Catalogue expanded** from 10 SKUs to the deck's full portfolio: 46 KHAN
  products (beverage + food) and the 6 archived T'RASA drinks. Detail pages
  exist only for the 16 SKUs with copy; the rest keep a card and a WhatsApp CTA.
- **T'RASA is archived (D1).** `/trasa/` and the six drinks still build, but
  T'RASA is out of the navigation, the home page and the reseller offer. A
  footer link keeps the route reachable. The booth-package block was removed
  from `/reseller/` and now lives only on the archived T'RASA page.
- **Contact (D3):** `order@khan-aroma.com` is canonical; the Campton office and
  the BSD operational address are both published, labelled separately.
- **Taxonomy (D2):** division → line is the client's, and `Premium Powder` /
  `Premium Beans` / `Popping Boba` survive as the `range` badge.
- **Imagery (D5):** twelve Pexels photographs now fill the atmosphere and
  menu-inspiration slots (home hero slide 4, audience card, two galleries, the
  reseller band, the products hero). They are not presented as KHAN's facility
  or products; credits and licence are in `src/media/CREDITS.md`, and the shot
  list that replaces them is `docs/MEDIA_BRIEF.md`.
- **Design:** warm ivory/gold/clay/leaf palette, Montserrat + Plus Jakarta Sans
  (Montserrat matches the wordmark; Fraunces was retired with the full-screen
  hero), photographic sliders, scroll reveal, fixed-ratio images, and a full
  illustration-free SVG accent set. All self-hosted; no third-party fonts.

Section 0 below describes the previous release and is kept for history.


## 0. Project Status

**Last updated:** 2026-09-22. This section tracks what is actually built, and supersedes the instruction-style sections below where the two disagree.

### Decisions resolved

- **The 1 kg beverage powders are KHAN-Aroma products, not T'RASA.** T'RASA is the **ready-to-drink line only**. This cleared §12 Q1 and Q2 and corrected an earlier mistake: the six powders had been labelled T'RASA in the hero, in every product's order message, and on the catalogue page. All of that is now KHAN-Aroma.
- **The six T'RASA drinks** are, per the live site's "Premium Drinks": Coklat Klasik T'Rasa, Kopi Susu Aren T'Rasa, Matcha T'rasa Strawberry, Taro Senja Ungu, Teh Segar Hijau Merekah, Teh Serai Tropis.
- **Language:** both locales, always (§12 Q4). English lives under `/en/`.
- **The KHAN catalogue is grouped into three product lines** the owner supplied: **Premium Powder** (the six 1 kg packs), **Premium Beans** (Arabica, Special Blend) and **Popping Boba** (Mango, Strawberry). A product's own `category` field decides its line; `src/lib/product-lines.ts` only fixes the order, so a new line is added in content and in that one list. The grouping applies to the nav panels, the catalogue page, and the home shelf — which now shows the six Premium Powders only, because they are the one line shot as cut-outs and so read as a row of objects rather than a mix of packs and photographs.
- **There are no forms, which retires §12 Q9.** Every CTA is a prefilled `wa.me` link, routed to the WhatsApp number for its audience by `src/lib/cta.ts`. There is nothing to configure for a B2B lead form, and the site collects nothing.
- **Navigation** is five items — Maklon, Beli Produk, T'RASA, Reseller, Tentang. The two product entries are filled from the catalogue and grouped by line; Tentang carries About, Experience Centre, Contact and Privacy.

### Built and verified

Verification is repeatable, not a one-off: `npm run check` is clean (75 files, 0 errors/warnings/hints), `npm run build` emits **51 pages**, `node scripts/link-audit.mjs` reports **50 routes with 0 orphans** (no route is reachable only by typing its URL), and `node scripts/pages-audit.mjs` confirms `.pages.yml` knows every key in the content.

| Area | State |
| --- | --- |
| Home | Hero (headline, audience router, Premium Powder shelf), Experience Centre, T'RASA band, Keunggulan KHAN, closing CTA, client-logo marquee |
| Catalogue | `/produk/` + 10 product detail pages, grouped into the three lines — 6 powders, 2 coffee beans, 2 popping boba |
| T'RASA | `/trasa/` + 6 drink detail pages, plus the franchise band |
| B2B | `/maklon/` |
| About | `/tentang/` — company story, vision, Keunggulan KHAN |
| Experience Centre | `/experience-centre/` — R&D services, session FAQ, consultation CTA |
| Reseller | `/reseller/` — both routes, product reselling and the Rp15.000.000 T'RASA booth package |
| Contact | `/kontak/` — four per-segment WhatsApp numbers, address, email, hours, socials, Google Maps link |
| Privacy | `/kebijakan-privasi/` — written around the fact that the site has no forms, cookies or server logs |
| English | Every route mirrored under `/en/`, with hreflang verified in both directions on the slugs that differ (`tentang`↔`about`, `kontak`↔`contact`, `kebijakan-privasi`↔`privacy`) |
| Navigation | Fulldev UI navigation menu with catalogue-driven, line-grouped dropdowns; scriptless mobile panel; footer column |
| Content model | `pages`, `products`, `site` collections. Inner pages are declared as content blocks and rendered by a single `PageSections` component, so adding a page is a YAML file and a thin route. |

**Products in scope: 10 KHAN-Aroma products and 6 T'RASA drinks.** The live site carries roughly 14 further powders (Avocado, Berry, Chocolate Milk, Coconut Candy, Creamer, Frappe-based, Green Tea Lemon, Jasmine, Matcha Susu Lembut, Pure Matcha, Strawberry, Taro, Vanilla Fruity, Yoghurt Blend) that are **abandoned by decision** — not migrated, and not mapped one to one, so they fall through to the `/product/*` splat and land on the catalogue. See §4 and `public/_redirects`.

### Not built yet

The pages in scope are complete. What remains is hardening rather than building:

- **`.pages.yml` is now current.** All 21 entries and 19 components cover every key in the content — the five new pages, the three product lines, `clients`, and the `panel`/`children` keys the navigation is built on. `scripts/pages-audit.mjs` checks this and exits non-zero if the config falls behind again, so run it after touching `schemas.ts` or `.pages.yml`. The one thing still unverified: the file has never been opened in the PagesCMS app itself.
- **The media layer.** All 13 new photographs are in, but the systematic part is not: there is no `Figure` component with fixed slot ratios and no written shot list (§14).
- **Share previews.** `og:image` and `twitter:image` are absent, so a link shared to WhatsApp renders as a text card with no picture — on this brand's primary channel, the cheapest visible gap left.
- **Structured data and measurement.** No JSON-LD, no analytics, no outbound `wa.me` click tracking.
- **The 301 map.** `/tentang-kami/` and WordPress pagination (`/page/N/`) still need real targets; this was blocked until the pages existed and is now unblocked. Deliberately deferred: DNS cutover.

### Known placeholders

Item 1 is resolved. The rest are open and must be replaced before launch.

1. ~~**Earnings claim** ("income jutaan per bulan")~~ — **approved by the owner** and shipping. Two stale `TODO(hukum)` comments still sit in `src/content/pages/{id,en}/trasa.yaml` and should be deleted; the matching comment in `reseller.yaml` already records the approval.
2. **Halal wording** — the live site says "on proses", so it is never stated as a claim. The Maklon FAQ says certification is in progress and is flagged for legal review.
3. **Reseller and maklon MOQ / margin** — the Maklon FAQ carries an explicit `PLACEHOLDER` answer.
4. **Shopee and Tokopedia URLs** — rendered as disabled "Segera tersedia" chips.
5. **Client logos** — the marquee sets placeholder names in type. No invented logo ships; a real logo drops in by filling the `logo` field.
6. **Bean and boba photography** — the only originals are promotional flyers with a QR code and a phone number that is not one of ours. They are cropped to the pouch, which removes most of that chrome; clean packshots are still wanted.
7. **T'RASA booth photograph** — the franchise band is built to read as a deliberate single column until it arrives.
8. **"Keunggulan KHAN"** — still using the value themes from §7.4 as a stand-in for the existing caption.

---

## 1. Company Snapshot

- **Legal name:** PT Kharisma Aroma Nusantara
- **Brand name:** KHAN-Aroma / KHAN
- **Website:** https://khan-aroma.com
- **Location:** Tangerang, Indonesia
- **Industry:** Food & Beverage ingredient manufacturer and solution provider
- **Core identity:** Creative partner and “One Stop Solution” for F&B beverage ingredients
- **Primary tagline/caption:**
  > “Beverage Ingredient Solution” untuk bisnis F&B Anda!
- **Brand name philosophy:**
  - **Kharisma** = keunikan / uniqueness
  - **Aroma** = kekayaan rasa / richness of taste
  - **Nusantara** = cita rasa lokal / local flavor
- **Public presence:** Current website is minimal. LinkedIn and other public listings contain more detailed product and brand information. The revamp should make the website the central, clear conversion hub.

---

## 2. Brand Architecture

The website must clearly separate the master brand from its product/service lines and sub-brand.

### 2.1 KHAN-Aroma — Master Brand / B2B Ingredient Solution

KHAN-Aroma is the main company brand. It focuses on:

- Beverage powders and premixes
- Premium beverage ingredients
- Coffee solutions
- Fruit concentrates
- Custom R&D / Maklon
- KHAN Experience Centre

**Positioning:** A trusted, innovative, one-stop beverage ingredient partner for F&B businesses.

### 2.2 T’RASA — Separate Ready-to-Drink Brand

T’RASA is a **ready-to-drink beverage brand/product** under KHAN-Aroma.  
It must be positioned separately from KHAN-Aroma’s B2B ingredient business.

**Role of T’RASA:**

- Consumer-facing / retail-facing ready-to-drink beverages
- Sold via B2C channels such as Shopee, Tokopedia, or the website
- Can also be relevant to resellers
- Should not be confused with KHAN-Aroma’s B2B premix, maklon, or ingredient services

**Recommended brand relationship language:**

> T’RASA by KHAN-Aroma  
> Produk siap minum dari KHAN-Aroma.

### 2.3 KHAN Experience Centre — Service / Experience Hub

The KHAN Experience Centre is a key differentiator and B2B conversion tool.

**Provided description to use:**

> KHAN Experience Center menjadi pusat Research & Development untuk menghasilkan produk minuman terbaik bagi usaha F&B Anda! Kami akan membantu Anda menciptakan resep terbaik, menyediakan bahan baku yang dibutuhkan, menghitung Harga Pokok Penjualan, hingga rekomendasi harga jual sesuai dengan target market bisnis Anda. Hubungi KHAN untuk konsultasi lebih lanjut!

**Copy implications:**

- Position it as a hands-on R&D and business consultation center.
- Emphasize recipe creation, raw material supply, HPP calculation, and pricing strategy.
- Use strong B2B CTAs: consultation, visit, trial, custom formulation.

---

## 3. Target Markets & Funnel Strategy

The new website must funnel visitors into three clear paths.

### 3.1 B2B — Primary Money Maker

**Offer:** Customized product / Maklon, custom R&D, beverage ingredient solutions, Experience Centre consultation.

**Target audience:**

- Café, restaurant, hotel, and food service owners
- F&B brand owners
- Distributors, importers, and commercial buyers
- Businesses wanting private-label or custom beverage products

**Needs / pain points:**

- Consistent taste across batches
- Custom flavor development
- Scalable production
- Competitive HPP
- Halal and quality assurance
- Reliable supply
- Market-relevant product innovation

**Primary CTAs:**

- Konsultasi Gratis
- Hubungi KHAN
- Mulai Maklon
- Jadwalkan Sesi di KHAN Experience Centre
- Diskusikan Formula Anda

**Key pages:**

- B2B / Maklon
- Custom R&D
- KHAN Experience Centre
- Products for Business
- Contact / Consultation

### 3.2 B2C — Retail / Direct-to-Consumer

**Offer:** Ready-to-sell beverage powders and T’RASA ready-to-drink beverages.

**Channels:**

- Shopee
- Tokopedia
- Own website

**Target audience:**

- Home brewers
- Small café / warung owners
- Consumers who want café-style drinks at home
- Online shoppers

**Primary CTAs:**

- Beli Sekarang
- Lihat Produk
- Belanja di Shopee
- Belanja di Tokopedia
- Coba T’RASA

**Key pages:**

- Shop / Product Catalog
- T’RASA
- How to Buy
- Recipes / Inspiration

### 3.3 Reseller — Partnership / Distribution

**Offer:** Opportunity for individuals or institutions to resell KHAN-Aroma and/or T’RASA products.

**Target audience:**

- Individuals wanting side income
- Online sellers
- Toko bahan kue / minuman
- Cafés, kiosks, agents, institutions
- Distributors

**Primary CTAs:**

- Daftar Reseller
- Jadi Mitra KHAN
- Hubungi Tim Reseller
- Ambil Peluang Bisnis Ini

**Key pages:**

- Reseller / Partnership Program
- Benefits
- Requirements
- Registration / Contact

---

## 4. Product Portfolio

### 4.1 Core Categories

1. **Beverage Powders & Premixes**
2. **Premium Beverage Ingredients**
3. **Coffee Solutions**
4. **Fruit Concentrates**
5. **Custom R&D / Maklon**

### 4.2 Spearhead / Best-Seller Products

These are the priority products to feature prominently.

**Premium Powder line — the 1000 gram beverage powders, KHAN-Aroma products, not T'RASA:**

1. Dark Chocolate
2. Matcha Latte
3. Lemon Tea
4. Lemongrass Tea
5. Lychee Tea
6. Mango Tea

**Premium Beans line (KHAN-Aroma), 2 products:** Arabica, Special Blend.

**Popping Boba line (KHAN-Aroma), 2 products:** Mango, Strawberry.

**T'RASA ready-to-drink, 6 products:** Coklat Klasik T'Rasa, Kopi Susu Aren T'Rasa, Matcha T'rasa Strawberry, Taro Senja Ungu, Teh Segar Hijau Merekah, Teh Serai Tropis.

That is the full product scope for this release: **10 KHAN-Aroma products and 6 T'RASA drinks.** The live site carries roughly 14 further powders (Avocado, Berry, Chocolate Milk, Coconut Candy, Creamer, Frappe-based, Green Tea Lemon, Jasmine, Matcha Susu Lembut, Pure Matcha, Strawberry, Taro, Vanilla Fruity, Yoghurt Blend) that are deliberately out of scope; their legacy URLs still need a redirect decision.

**Copy implications:**

- Use these as hero products on Home and Product pages.
- Create individual product copy for each flavor: taste profile, aroma, best served as, target customer, usage ideas.
- Emphasize 1000g format for businesses and serious home users.
- Link to marketplace and/or reseller CTA.

### 4.3 Other Known Product Lines

- Premium beverage ingredients, including creamer positioned as “foundation of taste”
- Coffee solutions: green coffee beans, roasted & ground coffee, spray-dried coffee
- Fruit concentrates
- T’RASA ready-to-drink beverages

---

## 5. Messaging Pillars

Use these pillars consistently across the website.

1. **One Stop Solution**
   - From ingredients to recipe development to HPP and pricing support.

2. **Customization & Maklon**
   - Tailored formulas for F&B businesses.

3. **Authentic Taste / Nusantara Flavor**
   - Local Indonesian taste combined with market-relevant innovation.

4. **Consistency & Quality**
   - Stable taste from first cup to thousandth cup.

5. **R&D Precision & Technology**
   - Micro-emulsion, modern technology, competent team.

6. **Business Growth**
   - Help clients calculate HPP, set selling price, and target the right market.

7. **Trusted Partnership**
   - KHAN as a loyal and creative partner, not just a supplier.

8. **Practical & Premium**
   - Easy-to-use, time-saving, premium-quality beverage solutions.

9. **Halal & Market-Ready**
   - Halal certification should be highlighted if confirmed and legally approved for copy.

---

## 6. Brand Voice & Tone

### Overall Voice

- Professional
- Trustworthy
- Innovative
- Warm and collaborative
- Business-oriented but approachable

### Tone by Segment

| Segment  | Tone                                                       |
| -------- | ---------------------------------------------------------- |
| B2B      | Consultative, solution-oriented, credible, ROI/HPP-focused |
| B2C      | Friendly, appetizing, simple, lifestyle-oriented           |
| Reseller | Opportunity-driven, supportive, clear, partnership-focused |

### Language

- Primary language: **Bahasa Indonesia**
- Secondary: **English**
- Keep the tagline in its exact Indonesian form.

---

## 7. Mandatory Copy / Provided Text

### 7.1 Tagline

> “Beverage Ingredient Solution” untuk bisnis F&B Anda!

### 7.2 About Us / Tentang Kami

Use the following text as the base for the About Us page:

> PT Kharisma Aroma Nusantara (KHAN) adalah mitra terpercaya dalam perjalanan bisnis F&B Anda. Sebagai “One Stop Solution” untuk menciptakan kreatifitas dalam industri bahan baku makanan dan minuman. Berawal dari seni menciptakan bubuk minuman dengan rasa autentik, kami menggabungkan imajinasi, inovasi, dan pengalaman untuk memberikan solusi bagi pelanggan.
>
> Nama KHAN mencerminkan filosofi kami: Kharisma (keunikan), Aroma (kekayaan rasa), dan Nusantara (cita rasa lokal). KHAN berkomitmen menghadirkan produk premix minuman yang adaptif dengan perkembangan pasar, sekaligus memenuhi cita rasa masyarakat Indonesia. Dengan dukungan riset yang presisi, teknologi mutakhir, dan tim yang kompeten, maka KHAN dapat membantu pelanggan untuk berkreasi tanpa batas.

### 7.3 Visi KHAN

> Menjadi mitra terpercaya dalam menciptakan kreativitas tanpa batas di industri F&B, mewujudkan imajinasi hingga menjadi pengalaman rasa yang unik, dan relevan.

### 7.4 Keunggulan KHAN

**Instruction from client:**

> Masukan caption yang sudah existing saja.

**Agent note:** Use the existing “Keunggulan KHAN” caption from the current website. If unavailable, use the known value themes from prior research:

- Konsistensi rasa
- Inovasi & autentisitas
- Kemitraan jangka panjang
- Kualitas premium & praktis
- Dukungan riset dan teknologi
- Halal dan aman

### 7.5 KHAN Experience Centre

Use the following text as provided:

> KHAN Experience Center menjadi pusat Research & Development untuk menghasilkan produk minuman terbaik bagi usaha F&B Anda! Kami akan membantu Anda menciptakan resep terbaik, menyediakan bahan baku yang dibutuhkan, menghitung Harga Pokok Penjualan, hingga rekomendasi harga jual sesuai dengan target market bisnis Anda. Hubungi KHAN untuk konsultasi lebih lanjut!

---

## 8. Recommended Website Architecture

This is a suggested structure for copywriting and funnel clarity. **Build status:** sections 1–8 all exist as routes — Home, About (`/tentang/`), Maklon (`/maklon/`), Products (`/produk/`), T'RASA (`/trasa/`), Experience Centre (`/experience-centre/`), Reseller (`/reseller/`) and Contact (`/kontak/`). Section 9, the blog, is the only part deliberately left unbuilt, and stays deferred until there is someone to write it.

1. **Home**
   - Hero with tagline
   - Three audience paths: B2B, B2C, Reseller
   - Best-seller beverage powders
   - KHAN Experience Centre highlight
   - T’RASA separate section
   - Trust signals
   - CTAs

2. **About Us / Tentang Kami**
   - Provided company story
   - Vision
   - Keunggulan KHAN
   - Team / technology / certification

3. **B2B / Maklon**
   - Custom product offer
   - Maklon process
   - Why KHAN
   - Experience Centre
   - FAQ
   - Consultation form

4. **Products**
   - Core categories
   - Best sellers: Dark Chocolate, Matcha Latte, Lemon Tea, Lemongrass Tea, Lychee Tea, Mango Tea
   - Product detail pages
   - Marketplace links

5. **T’RASA**
   - Separate brand page
   - Ready-to-drink product line
   - Brand story
   - Where to buy
   - Reseller inquiry

6. **KHAN Experience Centre**
   - R&D center explanation
   - Services: recipe creation, raw materials, HPP, pricing recommendation
   - Booking / consultation CTA

7. **Reseller / Partnership**
   - Program overview
   - Benefits
   - Requirements
   - Registration form
   - Contact

8. **Contact / Consultation**
   - B2B consultation form
   - Reseller form
   - General inquiry
   - Location, WhatsApp, email, social media

9. **Blog / Resources** _(optional but recommended)_
   - Beverage trends
   - Recipes
   - HPP tips
   - Reseller success stories

---

## 9. Funnel Mapping

| Stage         | B2B                                | B2C                                 | Reseller                            |
| ------------- | ---------------------------------- | ----------------------------------- | ----------------------------------- |
| Awareness     | SEO, LinkedIn, ads, Home           | Marketplace, social media, T’RASA   | Social media, community             |
| Consideration | Products, Experience Centre, About | Product pages, recipes, reviews     | Reseller benefits, margin potential |
| Conversion    | Consultation / Maklon form         | Shopee, Tokopedia, website checkout | Reseller registration               |
| Retention     | Ongoing R&D support, supply        | Repeat purchase, loyalty            | Ongoing support, new products       |

---

## 10. SEO & Keyword Themes

Use naturally in copy.

**Indonesian keywords:**

- beverage ingredient solution
- bubuk minuman
- premix minuman
- supplier bubuk minuman
- maklon minuman
- custom R&D minuman
- bahan baku minuman
- bubuk minuman 1kg
- dark chocolate powder
- matcha latte powder
- lemon tea powder
- lemongrass tea powder
- lychee tea powder
- mango tea powder
- reseller bubuk minuman
- T’RASA
- minuman siap saji

**English keywords for B2B/export:**

- beverage ingredient supplier Indonesia
- custom beverage premix
- private label beverage manufacturer
- beverage R&D center
- coffee solution supplier

---

## 11. CTAs by Page / Segment

### B2B

- Konsultasi Gratis
- Hubungi KHAN
- Mulai Maklon
- Jadwalkan Sesi di KHAN Experience Centre
- Diskusikan Formula Anda
- Minta Penawaran

### B2C

- Beli Sekarang
- Lihat Produk
- Belanja di Shopee
- Belanja di Tokopedia
- Coba T’RASA
- Lihat Resep

### Reseller

- Daftar Reseller
- Jadi Mitra KHAN
- Hubungi Tim Reseller
- Ambil Peluang Bisnis Ini
- Konsultasi Program Reseller

---

## 12. Open Questions / Decisions Needed

Status as of the current build. Anything marked **Answered** is already reflected in the site and should not be reopened without a content change.

1. **T’RASA scope — Answered.** Ready-to-drink only. The retail powders are KHAN-Aroma.
2. **Retail powder branding — Answered.** The 1 kg powders sit under KHAN-Aroma. See §0.
3. **Existing “Keunggulan KHAN” caption — Open.** Still standing in with the §7.4 value themes. This is the oldest open item and the only one that is purely a copy round-trip.
4. **Language — Answered.** Both locales, always. English under `/en/`.
5. **Domain strategy — Decided in practice, not confirmed.** T'RASA ships as `/trasa/` under the main domain, and the nav, footer, hreflang and redirect map all now assume that. If T'RASA should ever have its own domain, this is the assumption to revisit — cheap today, expensive after launch.
6. **Reseller program details — Partly answered.** The T'RASA booth package is Rp15.000.000 and that figure is in the copy. Still open: the product-reselling MOQ, margin, territory scheme and booth package contents. All four render as visible `PLACEHOLDER` answers rather than invented numbers.
7. **Halal certification — Open.** The live site says “on proses”, so it is never stated as a claim. The Maklon FAQ says certification is in progress and is flagged for legal review before publication.
8. **Marketplace links — Open.** No Shopee or Tokopedia URL exists. They render as disabled “Segera tersedia” chips instead of dead links; switching one on is a `kind` change from `placeholder` to `link` plus the `href`.
9. **B2B lead form fields — Retired.** There is no form. Every CTA opens a prefilled WhatsApp conversation, routed per audience. See §0.
10. **Brand assets — Partly supplied.** Logo, colours and fonts are in and drive the design tokens; 13 product and facility photographs have been added. Still wanted: clean packshots for the beans and boba, clean T'RASA drink photography, the T'RASA booth, and an Experience Centre session shot.

---

## 13. Agent Instructions

When writing copy:

- Always identify which audience segment the page serves: **B2B**, **B2C**, or **Reseller**.
- Keep **KHAN-Aroma** and **T’RASA** clearly separated.
- Do not position KHAN-Aroma as a ready-to-drink brand; that is T’RASA’s role.
- Use the provided tagline exactly.
- Use the provided About Us, Vision, and Experience Centre text as foundational copy.
- For “Keunggulan KHAN,” use the existing caption once supplied.
- Emphasize the best-seller beverage powders.
- The KHAN catalogue is presented in three named lines — **Premium Powder**, **Premium Beans**, **Popping Boba**. Use those names verbatim; they are product-line names, not descriptions, so they are not translated (the same rule as the tagline).
- Drive B2B visitors toward consultation or Maklon.
- Drive B2C visitors toward Shopee, Tokopedia, or website purchase.
- Drive reseller visitors toward registration or contact.
- Maintain a professional, trustworthy, innovative, and warm tone.
- Avoid unverified claims about certifications, ingredients, or production capacity.
- If information is missing, insert a clear placeholder rather than inventing details.

---

## 14. Next Steps

Sections 1–11 are reflected in the build, and the five remaining pages shipped. Section 12's substantive questions are closed — what is left there is supplying copy and numbers, not making decisions.

This round also closed the CMS gap and fixed a live conversion bug. The order message on the six Premium Powder products sat outside their `cta` block, so the schema dropped it and those order buttons opened WhatsApp with an empty message instead of naming the product — a silent failure, because everything still built. Both are corrected, and `scripts/pages-audit.mjs` now guards the first. The next iteration, in priority order:

### 1. Share previews and structured data

- `og:image` and `twitter:image` in `BaseLayout.astro`. The rest of the Open Graph block is already in place — title, description, url, locale — so only the image is missing, and its absence shows on every WhatsApp share.
- JSON-LD: `Organization` sitewide, `Product` on the detail pages, `FAQPage` on `/maklon/`.

### 2. The media system

The site is text-driven and should be media-driven, and this is the largest piece of unscoped work left. Three parts:

1. A `Figure` component — fixed slot ratios, `sizes`, first image eager then lazy, optional caption and tint bloom.
2. Named slot types, so photography can be briefed to a ratio: 16:9 bands, 3:2 splits, 4:3 cards, 4:5 portrait.
3. A written shot list, by subject and ratio, for the photographer.

No new photography is needed to build parts 1 and 2 — the existing 13 assets can be poured into the slots, and the shot list then says what to replace.

### 3. Small tidy-ups

- Fix or remove `DRINKS_LINE` in `src/lib/product-lines.ts`. It is exported but unused, and its value (`"Ready to Drink"`) matches neither locale's actual T'RASA category (`"Minuman Siap Saji"` / `"Ready to drink"`) — so if anyone starts using it to group drinks it would silently match nothing.
- Complete the 301 map: `/tentang-kami/` → `/tentang/` (note the new slug drops `-kami`), and a decision on WordPress pagination `/page/N/`.
- Analytics plus a `wa.me` outbound-click event, so the WhatsApp CTAs stop being invisible. Every conversion on this site goes through that link.

### 4. Before launch

- Mobile QA on a real device.
- Supply the four open items from §12: the Keunggulan caption, halal wording, the reseller and maklon terms, and the marketplace URLs.
- DNS cutover, then verify the redirect map against the live legacy URLs.

---

**End of context document.**
