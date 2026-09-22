# KHAN-Aroma Website Copy Revamp — Context Document

**Document purpose:** Provide all strategic, brand, product, audience, and messaging context needed for an agentic AI to start or continue writing website copy for **KHAN-Aroma** and its sub-brand **T’RASA**.  
**Primary objective:** Clarify what KHAN-Aroma does and funnel visitors by audience segment: **B2B**, **B2C**, and **Reseller**.  
**Secondary objective:** Separate **T’RASA** as its own brand/product under KHAN-Aroma, distinct from KHAN-Aroma’s ingredient-solution business.

---

## 0. Project Status

**Last updated:** 2026-09-22. This section tracks what is actually built, and supersedes the instruction-style sections below where the two disagree.

### Brand decisions resolved

- **The 1 kg beverage powders are KHAN-Aroma products, not T'RASA.** T'RASA is the **ready-to-drink line only**. This cleared §12 Q1 and Q2 and corrected an earlier mistake: the six powders had been labelled T'RASA in the hero, in every product's order message, and on the catalogue page. All of that is now KHAN-Aroma.
- **The six T'RASA drinks** are, per the live site's "Premium Drinks": Coklat Klasik T'Rasa, Kopi Susu Aren T'Rasa, Matcha T'rasa Strawberry, Taro Senja Ungu, Teh Segar Hijau Merekah, Teh Serai Tropis.
- **Language:** both locales, always (§12 Q4).
- **Navigation order** follows the hero router: Maklon → Beli Produk → T'RASA → Reseller, with product dropdowns filled from the catalogue.

### Built and verified

| Area | State |
| --- | --- |
| Home | Hero (headline, audience router, KHAN pack shelf), Experience Centre, T'RASA band, Keunggulan KHAN, closing CTA, client-logo marquee |
| Catalogue | `/produk/` + 10 product detail pages — 6 powders, 2 coffee beans, 2 popping boba |
| T'RASA | `/trasa/` + 6 drink detail pages, plus the franchise band |
| B2B | `/maklon/` |
| English | Every route mirrored under `/en/` |
| Navigation | Fulldev UI navigation menu with catalogue-driven dropdowns; mobile panel; footer column |
| Content model | `pages`, `products`, `site` collections, mirrored in `.pages.yml` for PagesCMS |

**Products in scope: 10.** The live site carries roughly 30 others (Avocado, Berry, Chocolate Milk, Jasmine, Pure Matcha, Taro, Strawberry, Yoghurt Blend…) that are deliberately **not** migrated — see §4 and §12.

### Not built yet

About, KHAN Experience Centre, Reseller and Contact pages; Privacy; the remaining ~14 product detail pages; the rest of the 301 redirect map; DNS cutover.

### Known placeholders that must be replaced before launch

1. **Earnings claim** on the T'RASA franchise band ("income jutaan per bulan") — needs the owner's sign-off; Indonesian franchise marketing is regulated.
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

**Beverage Powders, 1000 gram — these are KHAN-Aroma products, not T'RASA:**

1. Dark Chocolate
2. Matcha Latte
3. Lemon Tea
4. Lemongrass Tea
5. Lychee Tea
6. Mango Tea

**Coffee beans (KHAN-Aroma), 2 products:** Arabica, Special Blend.

**Popping boba (KHAN-Aroma), 2 products:** Mango, Strawberry.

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

This is a suggested structure for copywriting and funnel clarity.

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

Before final copy is written, confirm:

1. **T’RASA scope:** Is T’RASA only ready-to-drink, or will it also cover retail beverage powders?
2. **Retail powder branding:** Do the 1000g beverage powders sit under KHAN-Aroma, T’RASA, or both?
3. **Existing Keunggulan caption:** What is the exact existing caption from the current website?
4. **Language:** Bahasa Indonesia only, or bilingual?
5. **Domain strategy:** Will T’RASA have its own domain/subdomain, or a page under khan-aroma.com?
6. **Reseller program details:** Margin, minimum order, requirements, support, training.
7. **Halal certification:** Certificate number, issuing body, and approved wording.
8. **Marketplace links:** Exact Shopee and Tokopedia URLs.
9. **B2B lead form fields:** What information should be collected?
10. **Brand assets:** Logo, colors, fonts, product photos, Experience Centre photos.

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
- Drive B2B visitors toward consultation or Maklon.
- Drive B2C visitors toward Shopee, Tokopedia, or website purchase.
- Drive reseller visitors toward registration or contact.
- Maintain a professional, trustworthy, innovative, and warm tone.
- Avoid unverified claims about certifications, ingredients, or production capacity.
- If information is missing, insert a clear placeholder rather than inventing details.

---

## 14. Next Steps

Sections 1–11 are now largely reflected in the build, and Section 12's first six questions are answered. What remains:

1. **Build the four remaining pages** — About (`/tentang/`), KHAN Experience Centre (`/experience-centre/`), Reseller (`/reseller/`) and Contact (`/kontak/`), plus Privacy. Reseller currently anchors into the home hero because the page does not exist.
2. **Supply the placeholders listed in §0.** The earnings claim, halal wording and reseller/maklon terms are the three that block a launch.
3. **Photography.** The shot list that still matters: a landscape B2B/Experience Centre session, landscape versions of the portrait phone shots, clean packshots for the beans and boba, and the T'RASA booth.
4. **Complete the 301 map** from the WordPress export — the ~14 unmigrated product slugs and the six product-category paths need a deliberate 301-or-410 decision.
5. **Verify `.pages.yml` in the PagesCMS app.** It parses, but it has never been opened there.
6. **Mobile QA on a real device**, plus a decision on the optional blog/resources section from §8.

---

**End of context document.**
