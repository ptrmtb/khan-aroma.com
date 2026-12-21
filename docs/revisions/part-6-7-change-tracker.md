# Client revision traceability — Website KHAN Parts 6 & 7

- **Implemented:** 22 December 2026
- **Scope:** Part 6 (Tentang Kami & Produk), Part 7 (Distributor & Pengembangan Menu), including the client's follow-up answers, urgent annotated screenshots `revisions-01.png` / `revisions-02.png`, and the desktop navbar follow-up.
- **Branch:** `main` — each area below is a separate commit so it can be reverted independently.
- **Client-facing follow-up:** [part-6-7-client-follow-up.md](part-6-7-client-follow-up.md)

## Status key

| Status | Meaning |
| --- | --- |
| **Done** | Change implemented and checked against the cited source. |
| **Done¹** | Change implemented with a clearly labelled temporary placeholder while a client asset/content is outstanding. See the gap register below. |
| **Partial** | Supplied parts implemented; remaining part depends on missing client content. |
| **Pending** | Source asks for content the client has not supplied yet; existing content/placeholder is retained. |
| **Kept** | Intentionally left unchanged, per source or explicit instruction. |
| **Already correct** | Existing state already met the request; no source change was needed. |

## Source key

| Code | Source document |
| --- | --- |
| **P6** | [Revisi website KHAN part 6 (Tentang Kami & Produk).pdf](<../../.revisions/Revisi website KHAN part 6 (Tentang Kami & Produk).pdf>) — PDF page number |
| **P7** | [Revisi website KHAN Part 7 (distributor & pengembangan menu).pdf](<../../.revisions/Revisi website KHAN Part 7 (distributor & pengembangan menu).pdf>) — PDF page number |
| **XLSX** | [Keterangan Label Powder Trasa.xlsx](<../../.revisions/Keterangan Label Powder Trasa.xlsx>) — sheet “Keterangan Label”, rows as noted |
| **BC-MD** | [blackcurrant-tea.md](../../.revisions/blackcurrant-tea.md) |
| **FB-MD** | [frappe-base.md](../../.revisions/frappe-base.md) |
| **COFFEE-IMG** | [coffee-icon.png](../../.revisions/coffee-icon.png) |
| **SPRAY-IMG** | [spray-dried-icon.jpeg](../../.revisions/spray-dried-icon.jpeg) |
| **R1** | [revisions-01.png](../../.revisions/revisions-01.png) — urgent client annotation on the home promo row |
| **R2** | [revisions-02.png](../../.revisions/revisions-02.png) — urgent client note on the home video feature placement |
| **NAV** | Internal screenshot of the staging header at ≥1536px (1232px-wide content crop) showing the overlap, followed by the user's decision “Do option 1 and option 2” on 22 December 2026 |
| **Q#** | Confirmed answers supplied by the user on 22 December 2026 (question numbers from the clarification round) |

## Commit index

| Commit | What it contains |
| --- | --- |
| `1c67b90` | Product `characteristics` + `upcoming` fields, revised About/Distributor/Menu Development schemas and CMS fields, Coming Soon `ProductCard`, detail-route/related-product filtering |
| `97214a8` | Blended Powder order, copy, upcoming flags, hidden products, and held-back Dark Chocolate copy |
| `4808c35` | Tea Based copy/order, Jasmine/Peach upcoming, new active Apple Tea with temporary cover |
| `f2dea4d` | Popping Boba weight correction (both flavours) |
| `2d8d481` | All six category descriptions + new Coffee category image |
| `89fbbcf` | New Spray-Dried Coffee product photo |
| `ab72764` | About page rewrite, Why KHAN section, legacy section cleanup, retained gallery |
| `225a09a` | Distributor & Reseller rewrite + package comparison component with Coming Soon state |
| `e9dbc46` | OEM/Private Label & Menu Development rewrite at the new URL + updated home slide links |
| `3434403` | Navigation labels/order, global tagline, header fit fix |
| `4e98dc0` | Review fix: tighten nav padding below `xl` so the Indonesian last item clears the language switcher at 1024px |
| `10e34dd` | README and codebase-guide reference updates |
| `29d1642`, `05aaf48`, `224d6bb`, _this docs commit_ | This tracker and the client follow-up document (initial version, deployment records, urgent addendum) |
| `906ebd6` | Urgent annotation `revisions-01.png`: remove duplicate Distributor & Reseller promo card and center the remaining single promo |
| `225c1fa` | Navbar follow-up options 1+2: cap search at `w-32`, make the gold CTA the only desktop contact item, keep contact text link in mobile menu |

## Change trace

### Shared product model

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| S-01 | Products need characteristics and serving/detail copy from the label files; upcoming products need a non-clickable state | P6 pp.5–9; Q#4, Q#20, Q#23 | Added `characteristics`, `upcoming`, detail rendering, upcoming card, route filtering; mirrored in Sveltia CMS | **Done** | `1c67b90` |
| S-02 | Upcoming products must not have detail pages or related/detail links | P6 p.6–7; Q#4 | `getStaticPaths` skips upcoming products; related products and recipe product links exclude them; featured selection excludes them | **Done** | `1c67b90`, `97214a8` |
| S-03 | Keep old generic specs (shelf life, storage) until real specs arrive | Q#6 | Existing `specs` values left in place for previously existing products; new copy added alongside them | **Kept** | `97214a8`, `4808c35` |

### Category copy and imagery

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| C-01 | Replace Blended Powder caption | P6 p.5 | New ID copy from the slide + EN translation | **Done** | `2d8d481` |
| C-02 | Replace Tea Based caption | P6 p.5 | New ID copy + EN translation | **Done** | `2d8d481` |
| C-03 | Replace Toppings caption | P6 p.5 | New ID copy + EN translation | **Done** | `2d8d481` |
| C-04 | Replace Coffee caption | P6 p.5 | New ID copy + EN translation; Robusta mention is logged as GAP-13 | **Done** | `2d8d481` |
| C-05 | Replace Ibuki Omigyu caption | P6 p.5 | New ID copy + EN translation | **Done** | `2d8d481` |
| C-06 | Replace Paradiso Tomato caption | P6 p.5 | New ID copy + EN translation | **Done** | `2d8d481` |
| C-07 | All category icons match the home page icons | P6 p.5 | All category tiles still use the shared `cover`; the new Coffee category image is used by home, mega-menu and Coffee category page | **Done** | `2d8d481` |
| C-08 | `coffee-icon.png` is the Coffee category image | Q#8; COFFEE-IMG | Converted to `coffee-category.webp`; replaces the old Coffee cover | **Done** | `2d8d481` |

### Blended Powder

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| B-01 | Active order: Frappe Base, Matcha Latte, Teh Tarik | P6 p.6; Q#2 | Orders set to 1, 2, 3; title kept as “Frappe Base” | **Done** | `97214a8` |
| B-02 | Upcoming order: Dark Chocolate, Milky Chocolate, Taro Latte, Coconut Candy; text only, not clickable | P6 p.6 | Orders 4–7 with `upcoming: true`; `ProductCard` shows Coming Soon placeholder and no link/detail pill | **Done¹** (GAP-09) | `97214a8` |
| B-03 | Take out Yoghurt and Creamer for now | P6 p.6 | Both set `hidden: true` (reversible; no detail pages/catalogue entries) | **Done** | `97214a8` |
| B-04 | Pure Matcha is replaced by Matcha Latte and safe to remove | Q#1 | Pure Matcha set `hidden: true` | **Done** | `97214a8` |
| B-05 | Revise Frappe Base detail copy from label | FB-MD | New descriptor, characteristics, ingredients; old serving suggestions remain because the source has none | **Partial** (GAP-02) | `97214a8` |
| B-06 | Revise Matcha Latte detail copy | XLSX rows 32–38 | New excerpt, characteristics, composition, net weight; hot/cold directions | **Done** | `97214a8` |
| B-07 | Dark Chocolate is upcoming but its detail copy is supplied; store it unpublished | P6 p.6; XLSX rows 32–38; Q#4 | Full new copy saved on the entry; `upcoming: true` so it is not rendered/clickable yet | **Done** | `97214a8` |
| B-08 | Keep Teh Tarik existing description until new copy arrives | P6 p.6; Q#5 | Only order was changed to 3; old copy untouched | **Pending** (GAP-01) | `97214a8` |

### Tea Based

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| T-01 | Active order: Lemon Tea, Lemongrass Tea, Lychee Tea, Mango Tea, Blackcurrant Tea | P6 p.7 | Orders 1–5; all five remain active | **Done** | `4808c35` |
| T-02 | Upcoming: Jasmine Tea, Peach Tea; same upcoming logo as other category | P6 p.7 | Orders 7–8; `upcoming: true`; shared Coming Soon card | **Done¹** (GAP-09) | `4808c35` |
| T-03 | Apple Tea is a new Tea Based product; active now; publish with temporary neutral cover | XLSX rows 14–20; Q#3 | New `apple-tea` product in ID/EN with copy from workbook, order 6, active detail page, temporary cover clearly labelled as photo coming soon | **Done¹** (GAP-07) | `4808c35` |
| T-04 | Lemon Tea new copy | XLSX rows 5–11 | Descriptor, characteristics, composition, serving directions (ID/EN) | **Done** | `4808c35` |
| T-05 | Lemongrass Tea new copy | XLSX rows 5–11 | Descriptor, characteristics, composition, serving directions (ID/EN); “ekstrak lemon” retained verbatim → GAP-14 | **Done** | `4808c35` |
| T-06 | Lychee Tea new copy | XLSX rows 14–20 | Descriptor, characteristics, composition, serving directions (ID/EN) | **Done** | `4808c35` |
| T-07 | Mango Tea new copy; normalise “Manggo” | XLSX rows 23–29; Q#22 | Descriptor, characteristics, composition, serving directions; spelling normalised | **Done** | `4808c35` |
| T-08 | Blackcurrant Tea new copy; normalise “Blackcurrent” | XLSX rows 23–29; BC-MD; Q#22 | Descriptor, characteristics, composition, serving directions (ID/EN) | **Done** | `4808c35` |

### Toppings and Coffee

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| TO-01 | Toppings weight is 1.2 kg, not 3 kg; keep can packaging | P6 p.8; Q#7 | Both flavour specs changed to `1.2 kg / kaleng` and `1.2 kg / can` | **Done** | `f2dea4d` |
| TO-02 | Toppings logo and order already correct | P6 p.8 | Left untouched | **Already correct** | — |
| TO-03 | Toppings detail copy will be shared separately | P6 p.8; Q#5 | Existing descriptions retained pending new copy | **Pending** (GAP-03) | `f2dea4d` only weight |
| CO-01 | Use new photo for Spray-Dried Coffee | P6 p.9; Q#6; SPRAY-IMG | Converted supplied granule photo to WebP and replaced the old cover/detail image | **Done** | `89fbbcf` |
| CO-02 | New Coffee category image | Q#8; COFFEE-IMG | See C-08 | **Done** | `2d8d481` |
| CO-03 | New coffee product images | P6 p.9 | Arabica and Special Blend still use old photos; Spray-Dried Coffee done | **Partial** (GAP-08) | `89fbbcf` |
| CO-04 | Coffee product copy will be shared separately | P6 p.9; Q#5 | Existing descriptions retained pending new copy | **Pending** (GAP-04) | — |

### About Us

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| A-01 | Replace About tagline and caption | P6 pp.2–3 | New H1 “Mitra Terpercaya untuk Solusi Produk dan Kebutuhan Bisnis F&B Anda.” + new caption, ID/EN | **Done** | `ab72764` |
| A-02 | Replace body with the four company paragraphs | P6 p.3 | Four paragraphs added verbatim (spacing/punctuation cleaned), ID/EN | **Done** | `ab72764` |
| A-03 | Add “Mengapa KHAN?” content | P6 p.3 | New schema-driven section with five A–E points and descriptions, ID/EN | **Done** | `ab72764` |
| A-04 | Only gallery and content aligned with client remains; older AI sections removed | Q#4, Q#9 | Removed milestones, values, duplicate why-us list and closing CTA; kept existing gallery and existing certification badges shown on the slide 2 reference | **Done** | `ab72764` |
| A-05 | Keep existing photos until new recommendations arrive | P6 p.2; Q#11 | Existing story image and three gallery images left in place | **Pending** (GAP-10) | — |
| A-06 | Use exact global tagline, not just About H1 | Q#3 | Global ID tagline = “Mitra Terpercaya untuk Solusi Produk dan Kebutuhan Bisnis Food & Beverage Anda”; EN = “Trusted Partner for Product Solutions and Your F&B Business Needs” | **Done** | `3434403` |

### Distributor & Reseller

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| D-01 | New H1/tagline, intro caption and three paragraphs | P7 p.2; Q#15 | New tagline as H1, “Mulai bisnis…” as caption, three body paragraphs, ID/EN | **Done** | `225a09a` |
| D-02 | Add “Mengapa Bergabung dengan KHAN?” five points and closing line | P7 p.2 | Five benefits + closing line added, ID/EN | **Done** | `225a09a` |
| D-03 | Remove old models (incl. Private Label on this page), process, CTA block and generic heading | P7 p.2; Q#12 | Removed old models/process/specialties/CTA/generic form heading; only new narrative, packages, benefits, closing and form remain | **Done** | `225a09a` |
| D-04 | Use custom form heading / go straight to form | P7 p.2; Q#18 | Form appears directly under “Hubungi Tim Kemitraan KHAN” (EN: “Contact the KHAN Partnership Team”) | **Done** | `225a09a` |
| D-05 | Prepare package comparison for Starter / Grow / Master with content “coming soon” | P7 p.2; Q#13 | New `PartnershipPackages` component + `packages` fields in schema/CMS; three cards render “Segera Hadir” / “Coming Soon” with edit-ready discount and benefits fields | **Done¹** (GAP-12) | `225a09a` |
| D-06 | Do not touch homepage partner section | Q#14 | Home partner tagline/caption left unchanged | **Kept** | — |

### OEM/Private Label & Menu Development

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| M-01 | New tagline, intro paragraph and Maklon paragraph | P7 p.4 | New H1, caption and intro, ID/EN | **Done** | `e9dbc46` |
| M-02 | Add “Keunggulan Maklon Bersama KHAN” six advantages | P7 p.4 | New heading + six benefit cards, ID/EN | **Done** | `e9dbc46` |
| M-03 | Add Experience Center continuation, closing lines and form lead-in | P7 p.5; Q#18 | Three closing paragraphs added; form preceded by “Konsultasikan kebutuhan Anda bersama Tim KHAN” (EN: “Consult your needs with the KHAN Team”) | **Done** | `e9dbc46` |
| M-04 | Replace all legacy page sections and AI-generated copy | P7 pp.4–5; Q#17 | Removed models/process/specialties/old CTA and old copy; new narrative only | **Done** | `e9dbc46` |
| M-05 | Publish at new page URL `/oem-private-label-menu-development/`, no redirect (staging only) | Q#1 | Route renamed; ID/EN pages generated at new URL; old `/id/menu-development/` and `/en/menu-development/` return 404; home slide links updated | **Done** | `e9dbc46` |
| M-06 | Page order/labels: Tentang KHAN – Produk – OEM/Private Label & Pengembangan Menu – Distributor & Reseller – Hubungi Kami | P7 p.5; Q#16 | Global nav order+labels updated for ID and EN; header/footer/mobile all consume same nav data | **Done** | `3434403` |
| M-07 | New photos will be shared later | P7 p.5; Q#19 | Existing business-hero image kept | **Pending** (GAP-11) | — |

### Global cross-cutting items

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| G-01 | English translations for all revised copy | Q#21 | Every new/updated page, category and product copy exists in both `id` and `en` | **Done** | all content commits above |
| G-02 | Clean up obvious typos/missing spaces without changing meaning | Q#22 | Corrected spacing and spelling in source copy (e.g. produk2, Yohgurt, Manggo, Blackcurrent, distribute); meaning preserved | **Done** | all content commits above |
| G-03 | Use only consumer-facing label copy on the website, not the print-only manufacturer/lot/PIRT blocks | Q#23 | Product detail pages show descriptor, characteristics, composition, net weight/specs and serving directions only | **Done** | `97214a8`, `4808c35` |
| G-04 | Keep new nav label from colliding with header controls | engineering follow-up | Long OEM label widened to 190px only for long labels; search width reduced at xl; horizontal padding tightened below xl after independent review found an 8px overlap at 1024–1032px. That initial sweep stopped at 1440px; a later screenshot exposed the `2xl` search expansion at 1536–1920px, resolved in N-01/N-02. Final sweep covered 1024–1920px every 2px in both locales. | **Done** | `3434403`, `4e98dc0`, `225c1fa` |
| G-05 | Keep developer docs accurate | engineering follow-up | Route, models, counts, component list refreshed | **Done** | `10e34dd` |

### Urgent annotated screenshots (22 December 2026)

| ID | Client request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| U-01 | Take out the **Distributor & Reseller** promo card at the bottom of the home page because the partnership banner is already above it | R1 | Removed the second `promos` item from both `home.id.json` and `home.en.json`; Home still links to the partnership page from the PartnerWithUs banner and nav. Updated `PromoRow` so the remaining single Resep/Recipes card is centered at a max width of 576px on desktop instead of sitting in a half-empty two-column grid. | **Done** | `906ebd6` |
| U-02 | “Penempatannya masih agak ragu apakah cocok disini, tapi nanti aku lihat di versi web” — the video feature placement is still a question the client will review later, not a confirmed move/removal instruction | R2 | No layout change made. The VideoFeature remains between OurProducts and GrowYourBusiness and still has its poster, play button, CTA and copy. Logged as GAP-16 pending the client's decision after web review. | **Pending client decision** | — |

### Desktop navbar follow-up (22 December 2026)

| ID | Request | Source | Implementation | Status | Commit |
| --- | --- | --- | --- | --- | --- |
| N-01 | Option 1 — cap the search field so the navbar stops colliding at wide desktop | NAV | `#header-search` is now always `w-32` (128px) from `xl` up; removed the `2xl:w-52` growth that stole 64px at 1536px+. Before: overlap −55.2px (ID) / −6.7px (EN) at 1536–1920px. After: ≥75.5px gap (ID) / ≥87.7px (EN) from 1280px up. | **Done** | `225c1fa` |
| N-02 | Option 2 — make the gold Contact button the single desktop contact item | NAV | Desktop nav maps `desktopLinks` (filters out the duplicate `/contact-us/` text link); the gold **Hubungi Kami / Contact Us** button remains at the right and receives `aria-current` on the contact page. The mobile menu still includes the text **Hubungi Kami / Contact Us** link. | **Done** | `225c1fa` |

## Gap register — not satisfied / awaiting client input

These are the only known items that are not fully closed. They are written as a ready-to-send message in the [client follow-up document](part-6-7-client-follow-up.md).

| ID | Gap | Where it comes from | Current handling |
| --- | --- | --- | --- |
| GAP-01 | New detail copy for **Teh Tarik** | P6 p.6 asks for updated copy; workbook has no Teh Tarik row | Previous description remains live |
| GAP-02 | **Frappe Base** serving directions | FB-MD has no serving section | Previous serving suggestions remain live |
| GAP-03 | New detail copy for **Popping Boba Mango** and **Popping Boba Strawberry** | P6 p.8 says copy will be shared | Previous descriptions remain live; weight is fixed |
| GAP-04 | New detail copy for **Arabica, Special Blend, Spray-Dried Coffee** | P6 p.9 says copy will be shared | Previous descriptions remain live |
| GAP-05 | Detail copy for upcoming **Milky Chocolate, Taro Latte, Coconut Candy, Jasmine Tea, Peach Tea** | P6 pp.6–7; Q#4 says details will follow | Cards show name + Coming Soon only; Dark Chocolate copy is stored unpublished |
| GAP-06 | Final **shelf life, storage, packaging specs** | Q#6 says harmless old specs can stay until client confirms real ones | Generic legacy specs retained; Apple Tea only has 1 kg packaging from workbook |
| GAP-07 | **Apple Tea product photo** | Q#2 says publish with temporary neutral cover | Temporary branded Apple Tea placeholder is live on the active product |
| GAP-08 | New photos for **Arabica** and **Special Blend** | P6 p.9; Q#8 says missing images should be logged | Old photos remain; category tile + Spray-Dried Coffee already updated |
| GAP-09 | Final shared **upcoming-product artwork** | P6 pp.6–7; Q#20 says temporary “Segera Hadir” placeholder is acceptable | Localised CSS placeholder shown on all six upcoming cards |
| GAP-10 | New **About Us photos** | P6 p.2; Q#11 | Existing story photo + three gallery photos retained |
| GAP-11 | New **OEM/Private Label & Menu Development photos** | P7 p.5; Q#19 | Existing meeting-room image retained |
| GAP-12 | **Starter / Grow / Master package comparison content** | P7 p.2 names the three packages; Q#13 asks for a coming-soon component | Component + fields exist; all three cards show Coming Soon placeholders |
| GAP-13 | **Robusta** is named in the new Coffee category copy but has no catalogue entry/product details | P6 p.5 vs current catalogue | Copy published as supplied; no product invented |
| GAP-14 | **Lemongrass Tea composition lists “ekstrak lemon”** in the workbook | XLSX row 8 | Published verbatim; flagged for client confirmation |
| GAP-15 | Client review of our **English translations** | Q#21 asked us to translate | English content is live; client may request wording changes |
| GAP-16 | **Placement of the “Cara Penyajian” video feature** is still doubtful to the client; they will review the web version before deciding | R2 | Video feature left at its existing position between OurProducts and GrowYourBusiness; no move/removal until client confirms |

## Verification performed

- `pnpm check` — 0 errors, 0 warnings (3 pre-existing hints in `index.astro`).
- `pnpm build` — 113 HTML pages generated; Pagefind indexed both languages.
- `pnpm check:links` — after the urgent promo removal, 115 HTML files and 201 unique internal references; no broken links (one duplicate partnership promo link removed).
- Browser checks against the production build (desktop 1440px, mobile 390px) in both locales:
  - product order and link/non-link state per category;
  - six upcoming products have no detail page, nine hidden/upcoming/removed product detail URLs return 404; Apple Tea and the other active details return 200;
  - new Menu Development URL returns 200; old URL returns 404; home CTA links point to new URL;
  - recipe “Products Used” links no longer point to hidden or upcoming products;
  - no horizontal overflow; no broken images on checked pages; header language switcher does not cover the last nav link at any swept width;
  - three package placeholders render under custom form headings; both forms present. 
- Urgent follow-up checks against the production build and live staging: home page in ID/EN shows exactly one promo card (Resep/Recipes only), centered at 390/768/1024/1280/1440px; no horizontal overflow; no broken images; only one main-area link to `/distributor-reseller/` remains (the PartnerWithUs CTA); VideoFeature is still present in its original section position.
- Final navbar sweep after options 1+2, against the production build and live staging: every 2px from 1024–1920px in both locales (449 widths per locale). Desktop nav shows four text links (Contact represented by the gold CTA); minimum gap to the right controls is **66.5px** (ID at 1024px) and **78.7px** (EN at 1024px); from 1280px up it is ≥75.5px (ID) / ≥87.7px (EN). Hit-test at the last desktop text link is correct at every width; no horizontal overflow; header height 85px; search input is 128px wide and visible at `xl+`; the mobile menu still contains the fifth **Hubungi Kami / Contact Us** link. On the contact page the CTA carries `aria-current="page"`.
- Staging was verified live after deploy with the same content assertions: all checks passed (`PROBLEMS none`); canonical URLs point to `https://staging.khan-aroma.com`.

## Staging deployment

| Field | Value |
| --- | --- |
| URL | <https://staging.khan-aroma.com> |
| Deployed | 22 December 2026 (Asia/Jakarta) |
| Deployed commit | `225c1fa` (`main`; navbar options 1+2; docs record follows) |
| Wrangler version ID | `dc7926ee-2bb4-45ba-9322-d82e108592a0` |
| Build | `SITE_URL=https://staging.khan-aroma.com`; `pnpm check`, `pnpm build`, `pnpm check:links` all passed before deploy |
| Smoke checks | Live staging header sweep passed in ID/EN at all widths 1024–1920px (minimum gap 66.5px/78.7px): four desktop text links plus gold Contact CTA, search 128px, correct hit-testing, mobile menu retains Contact text link. Live home still shows the single centered Resep/Recipes promo card and intact VideoFeature. Earlier Part 6–7 routes remain live; canonical URLs remain staging. |
