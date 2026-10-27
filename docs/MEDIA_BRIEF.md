# Media brief — photography & artwork

The revamp is photo-led, but the current build runs on **13 photographs
inherited from the previous site**. They are good enough to design against;
they are not enough to launch a corporate site with sliders on every page.
This brief lists every slot, its ratio, and what to shoot.

## 1. Ground rules

- **Ratios are fixed by the component.** Cropping happens in `Figure.astro`, so
  supply the ratio the slot asks for rather than a crop you like.
- **Shoot wide, deliver large.** Minimum 2400 px on the long edge, sRGB JPEG or
  WebP. Astro generates the responsive set; it cannot invent resolution.
- **Natural light, warm grade.** Kitchen and bar light, hands in frame, real
  steam and condensation. Avoid blue-grey office stock and avoid heavy filters.
- **No text or logos burned into photographs.** The site sets its own type.
- **Every photograph needs alt text**, in both locales. Alt text is content, not
  a build detail: it is the only accessibility field the CMS cannot infer.
- **People:** release forms for recognisable faces. The current facility photos
  show operators from behind, which is why they are usable.
- **Licensing:** if an image is sourced from the internet, record the source,
  licence and download date in `src/media/CREDITS.md` **before** it ships. A
  photo without a paper trail is not usable on a client site.

## 2. Slots in the current build

| Where | Ratio | Qty | What it needs |
| --- | --- | --- | --- |
| Home hero slider | 16:9 / 21:9 | 3 | One per message: production, Experience Centre, delivery/partnership |
| Home pillars | 3:2 | 3 | Product range, formulation session, partner shop |
| Audience cards | 4:5 | 3 | B2B consultation, product purchase, reseller at work |
| Product showcase | 4:3 | per SKU | Packshot (cut-out) or product photo |
| Experience Centre band | 4:3 + 1:1 inset | 2 | Bar/table with guests; detail of cups or recipe sheet |
| Feature split (About / Maklon / EC) | 4:5 + 1:1 | 2 per band | Facility process, QC, packing, delivery |
| Facility gallery | 4:3 + 3:2 | 5 | Mixing, QC, packing, delivery, front office |
| Clients wall | – | 7+ | Client logos as SVG (or 2× PNG, transparent) |
| Product detail | 1:1 / 4:3 | per SKU | Pack on neutral ground, no props |
| `/trasa/` archived page | 4:5 | 1 | Booth or drink line-up (still missing) |
| OG share image | 1200×630 | 1 | Currently `public/og-khan.jpg`, cropped from an existing photo |

## 3. Shot list by subject

### A. Facility (highest priority — proof of real production)

1. Wide of the production floor, two operators mid-task, natural depth.
2. Mixing line: ingredients entering the mixer, hands and scoops visible.
3. QC line: sample being weighed or tasted, close on the instrument.
4. Packing line: filled 1 kg packs in a row, sealing in progress.
5. Dispatch: boxes labelled and stacked, trolley moving.
6. Front office / reception with the KHAN mark readable.

### B. Experience Centre (the B2B differentiator)

7. Host and guest at the bar, glasses between them, mid-conversation.
8. Overhead of a recipe sheet, cups, spoons, and ingredient packs.
9. Close-up of a drink being built: powder into shaker, ice, pour.
10. Room wide, empty, showing the bar and seating (used for section bands).

### C. Products

11. The six 1 kg powders as a family line-up, then individually on white.
12. Beans and boba: clean packshots, no flyer chrome (current files are crops).
13. KHAN Food: Omigyu, Paradiso tomato range, granola, IQF fruit — one family
    shot plus individual packs.
14. Serving suggestion per hero SKU: one finished drink, one ingredient detail.

### D. People & partners

15. Reseller or café partner behind their counter, using KHAN products.
16. A delivery handover: boxes from KHAN into a shop.
17. Optional: team portrait for About (only with consent and releases).

### E. Vector & illustration

The design ships hand-drawn SVG accents (`Doodle.astro`: steam, citrus, beans,
leaf, dots) and Lucide icons. If the client has a brand illustration set, it
must match the warm palette and use a 2 px rounded stroke so it sits with the
existing marks.

## 4. File conventions

- Path: `src/media/<subject>/<slug>.<ext>`; e.g.
  `src/media/experience-centre/session-wide.webp`.
- Cut-outs: `src/media/products/cutout/<slug>.webp`, transparent background.
- Name by subject, never by camera filename.
- One asset per subject per ratio. If a shot must serve two ratios, supply the
  wider original and let the component crop — but check the subject survives.

## 5. What is already in place

`about-hero`, `pabrik-1..3`, `front-office-khan`, `khan-experience-center-01`,
`our-product-*`, `partners/kemitraan-1`, `markets/b2b-lab`,
`trasa-beverage-making`, the six pack cut-outs, two bean packs, two boba packs,
six T'RASA drinks, and the T'RASA poster. These cover the layout today; the
shot list above is what replaces and extends them.

## 6. Stock images currently in the build

Twelve Pexels photographs were added to give the layout real photography before
the client shoot. They are atmosphere and menu inspiration only — none of them
is presented as a KHAN facility, a KHAN product, or a KHAN customer.

| Where they appear | Files |
| --- | --- |
| Homepage "Inspirasi penyajian" gallery | `barista-pour`, `matcha-whisk`, `boba-cup`, `coffee-scoop`, `tomatoes-shadow`, `granola-bowl` |
| Homepage hero, slide 4 | `iced-tea-glass` |
| Homepage audience card "Beli produk" | `iced-tea-sun` |
| `/reseller/` ideal-partners band | `cafe-counter-warm` |
| `/produk/` hero | `tomato-board` |
| `/produk/` inspiration gallery | `latte-heart`, `matcha-sieve`, `coffee-scoop` |

Photographer, source page and licence for each file are in
`src/media/CREDITS.md` (Pexels License: free commercial use, attribution not
required). Two checks were applied when selecting them: no visible third-party
brand marks (one drinks line-up was rejected for a glass logo), and no image
that reads as a claim about KHAN's own operation.

**Replacement rule:** when a client photograph arrives for one of these slots,
swap the content path and delete the stock file in the same commit, then remove
its row from `CREDITS.md`. Do not leave a stock image in the production gallery,
a product card or an "our facility" context.
