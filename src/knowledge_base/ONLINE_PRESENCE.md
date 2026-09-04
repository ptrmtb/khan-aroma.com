# Online Presence Audit — khan-aroma.com & socials

> Compiled 2026-09-04 from live crawling of khan-aroma.com (WordPress + Avada theme + WooCommerce, Yoast SEO), sitemaps, Instagram, Linktree, LinkedIn, Glints & search engines.
> Purpose: baseline inventory for the revamp; every section below maps to content we must replace or rebuild.

---

## 1. Current Website — Technical Snapshot

| Item             | Finding                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| Platform         | WordPress + **Avada** theme + WooCommerce; Yoast SEO; page builder blocks                                           |
| Site title       | "Home - T'RASA by KHAN-Aroma" / "…- T'RASA by KHAN-Aroma" (all pages)                                               |
| Homepage URL     | https://www.khan-aroma.com/                                                                                         |
| Primary language | Indonesian (product names partly EN; EN PDF catalog exists)                                                         |
| Copyright        | "© 2025. PT Kharisma Aroma Nusantara."                                                                              |
| Footer socials   | Facebook / Twitter / Instagram / YouTube icons **all link to "#" placeholders** — not real profiles                 |
| Blog/catalog     | WooCommerce shop with paginated "Katalog Produk" archive (3 pages)                                                  |
| Contact CTA      | WhatsApp deep links (2 numbers) — no contact form on homepage; **About page has an inquiry form** ("Kirim Inquiry") |

### Sitemap / page inventory (Yoast, May 2026)

```
/                                  (homepage)
/beranda/                          (duplicate home, page-id based; legacy)
/tentang-kami/                     (About — richest content page)
/produksi-kami/                    (Production — rich content)
/katalog-produk/  (+page/2, page/3)(catalog archive)
/shop/   /cart/   /checkout/   /my-account/   (WooCommerce pages)
/privacy-policy-2/
+ 30 product URLs, 6 product categories
+ leftover Avada demo portfolio items (aesthetic-interior, avada-*-prebuilt-website, etc.) — DEMO CONTENT, remove
```

---

## 2. Homepage Content Map (current)

1. **Hero**: "Minuman Cepat Saji — Citarasa Kekinian / Trendi / Modern / Fusion / Artisan" + CTAs _Cek Katalog Kami_ / _Kenal Lebih Dalam_. Background: KHAN / T'Rasa logos.
2. **Premium Drinks slider**: Apple Mango, Coklat Klasik T'Rasa, Kopi Susu Aren T'Rasa, Matcha Susu Lembut, Matcha T'rasa Strawberry, Taro Senja Ungu, Teh Segar Hijau Merekah, Teh Serai Tropis + hidden "Private:" R&D items. CTAs _Beli Sekarang_ / _Jualan Sekarang_.
3. **Section label**: "MINUMAN PREMIUM KEKINIAN".
4. **3 service cards**: Franchising / Custom R&D / Drink Products → "Pelajari Lebih Lanjut".
5. **Produk Unggulan (featured products)** with filter chips: All / Beans / Fruit Concentrate / Popping Boba / Powder Tea / Premium Powder — items incl. Yoghurt Blend, Green Tea Lemon, Chocolate Milk, Coconut Candy, Creamer, Strawberry, Lemongrass, Pure Matcha (paged).
6. **CTA banner**: "Pesan Produk dengan Formula Kustom" → WhatsApp.
7. Footer: address, email, social icons (#), © 2025.

### Meta descriptions (useful SEO baseline)

- Home: _"Supplier Terlengkap Bahan Baku Minuman untuk Usaha Anda. Mulai dari Bubuk, Sirup, hingga Minuman Cepat Saji Siap Jual."_
- About: _"Kenali KHAN-Aroma, jantungnya industri minuman cepat saji Indonesia. Dari produksi sampai distribusi, kami menghadirkan inovasi dan kualitas."_
- Production: _"Jelajahi fasilitas produksi kami yang modern dan higenis. Setiap produk dihasilkan dengan memenuhi sertifikasi baku mutu produksi."_

---

## 3. Key Content Pages — Content Snippets (for rebuild)

### /tentang-kami/ (About)

- Brand story (see COMPANY_PROFILE.md "Positioning & Story")
- **Keunggulan Kami** (6 value props table)
- Vision statement
- **Layanan Kami**: "Manufaktur dan kustomisasi" + "View our services"
- "Untuk kebutuhan minuman cepat saji Anda — Produk Kami / Lihat produk kami"
- Inquiry form: Nama Lengkap*, Institusi/Nama Usaha*, Email*, Nomor Telepon*, Pesan Anda → Kirim Inquiry
- Also visible (page skeleton): 3-step production mini (Produksi/Manufaktur/Kustomisasi · Skala Besar)

### /produksi-kami/ (Production)

- Tabs/hero: "Produksi · Manufaktur · Kustomisasi — Skala Besar"
- Intro paragraph (bubuk premix fully customizable, large & small scale)
- 3 value cards: Problem Solver / Fast Respond / Development
- **Certifications strip**: ISO 22000 FSMS · Halal MUI · SNI Organik · Badan POM RI · HACCP M-BRIO
- **Bahan Baku Minuman** (5 categories) + "Siap pakai dan dapat dipesan sesuai formula tertentu"
- CTA "Hubungi Kami" (WA +62 811-7808-455 on this page variant)

### /katalog-produk/ (+pagination) — current UX

- Product cards show only **photo + name + category link**; clicking card goes to product page with **"Pesan via WhatsApp"** button. Prices not shown publicly (inquiry/WA-based sales).

---

## 4. Instagram — @khanaroma.id

| Metric / field    | Value (captured 2026-09-04)                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Handle            | @khanaroma.id                                                                                                                |
| Display name      | Kharisma Aroma Nusantara                                                                                                     |
| Bio               | "Produsen minuman bubuk terpercaya ✨ — Kualitas premium dengan harga kompetitif · Layanan maklon dalam jumlah kecil … more" |
| Stats             | 644 followers · 39 following · 56 posts                                                                                      |
| Link in bio       | linktr.ee/khanaroma2025                                                                                                      |
| Highlights        | "Who We Are?" · "Produk"                                                                                                     |
| Location tag used | BSD City                                                                                                                     |
| Posting cadence   | ~daily-multiple in Aug 2026 (product cards & promos)                                                                         |

**Content themes observed (Aug–Sep 2026 posts):**

- KHAN-branded product card launches: **Matcha Latte** ("bahan baku terpercaya untuk cita rasa matcha latte yang lembut dan konsisten — 100% powder matcha berkualitas, warna hijau cerah & rasa lembut, mudah larut, hasil konsisten, 1 kg"), **Coffee Latte** (reel), **Dark Chocolate**, **Taro**.
- Maklon/private-label promo carousel (Aug 2026): _"Mau punya produk minuman bubuk dengan brand sendiri?"_ — selling points: ✅ kualitas produk terpercaya, ✅ layanan terbaik & responsif, ✅ harga kompetitif, ✅ MOQ kecil cocok untuk bisnis baru, ✅ solusi mengembangkan brand minuman.
- 17 Agustus (Independence Day 2026) branding: "Dirgahayu Republik Indonesia 81 — Produk Lokal, Kualitas Internasional — Bangga Buatan Indonesia".
- Hashtags used: #maklonminumanbubuk #maklonminumankopi #maklonminumanserbuk #maklonminumaninstant #produksiminumanbubuk

> **Audit note:** numbers are small (644) but content is fresh & consistent. Visual identity = product-photo cards + KHAN logo. Grid inconsistency between KHAN powder cards and T'Rasa drink shots is an opportunity.

---

## 5. Other Channels

### Linktree — linktr.ee/khanaroma2025

- Title: **"khanaroma — Mitra rasa bahan baku minuman | Kualitas premium | Inovasi rasa | Layanan terbaik"**
- Links: Contact Us (WA +62 811-2801-3122) · Home (website) · **Product Catalog KHAN-AROMA** (Google Drive PDF) · Order (WA) · Instagram
- Joined: Oct 2025

### LinkedIn — id.linkedin.com/company/pt-kharisma-aroma-nusantara

- Tagline: "Your creative partner in the food and beverage ingredients industry"
- (Scraper could not read full profile — login required. Ask client for content/screenshot.)

### Glints (career listing)

- Listed as **"KHAN Beverage"**, verified Sept 2025 · Industry: Food & Beverages · Size 11–50 · Tangerang, Banten
- Address on file: Ruko Ice Business Park, Jl. BSD Grand Boulevard No. F-29, Pagedangan, Tangerang, Banten 15339

### Company registries/directories

- companyhouse.id, companieshouse.id, deepenrich.com list PT. Kharisma Aroma Nusantara (deepenrich: founded 2025, 11–50 employees, HQ Tangerang, privately held)
- **No news/press coverage found** (57 Bing hits, mostly the above directories + own properties)

### Gaps / missing

- Facebook, X/Twitter, YouTube, TikTok: **no real accounts found** (footer icons are "#" placeholders)
- No Google Business Profile verified from our side (worth checking with client)
- No online shop prices — sales is 100% via WhatsApp/inquiry
