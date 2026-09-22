import { z } from "astro/zod";

/**
 * Shared Zod schemas for the content collections.
 *
 * Kept in their own module so components and pages can import the inferred
 * types without importing the collection config.
 */

export const ctaSchema = z.object({
  label: z.string(),
  /** `whatsapp` builds a wa.me deep link, `placeholder` is not yet clickable. */
  kind: z.enum(["whatsapp", "placeholder", "link"]).default("link"),
  audience: z.enum(["general", "b2b", "b2c", "reseller"]).optional(),
  /** Prefilled WhatsApp message. */
  message: z.string().optional(),
  /** Used when kind is `link`. */
  href: z.string().optional(),
  /** Shown when kind is `placeholder`, e.g. "Segera tersedia". */
  note: z.string().optional(),
});

/**
 * A flavour in the catalogue: one T'RASA 1 kg pack.
 *
 * There is no `slug` field — the slug *is* the filename, e.g.
 * `src/content/products/id/dark-chocolate.yaml` → `dark-chocolate`, which
 * `getCatalogue()` attaches when it reads the collection. The packs are shown
 * as cut-out physical objects rather than flat mockups, so `image` points at a
 * cut-out.
 */
export const productSchema = z.object({
  /**
   * Which brand the product belongs to. This is a real distinction, not a tag:
   * the 1 kg powders, the beans and the boba are KHAN-Aroma ingredients, while
   * the ready-to-drink line is T'RASA. It drives which page a product appears
   * on, and the two brands are art-directed differently (see `presentation`).
   */
  brand: z.enum(["khan", "trasa"]).default("khan"),
  name: z.string(),
  /** Short flavour note, e.g. "Cokelat pekat". Used on the shelf and on cards. */
  note: z.string(),
  /** Groups the list page, e.g. "Tea series". */
  category: z.string(),
  /**
   * How the product's art is shot, which decides how it is framed.
   *
   * `cutout` is a pack whose background has been removed — it is treated as a
   * physical object standing on a shelf, and gets a tint bloom behind it.
   * `photo` is a photograph or a product shot with its own background, so it
   * fills a fixed frame instead of floating.
   */
  presentation: z.enum(["cutout", "photo"]).default("cutout"),
  /** Cut-out packshot or product photograph, `/media/products/...`. */
  image: z.string(),
  imageAlt: z.string().optional(),
  /** Flavour colour: drives the bloom behind the pack and the active tab rule. */
  tint: z.string(),
  /** Contextual order CTA, shown wherever this flavour appears. */
  cta: ctaSchema,
  /** Sort order on the list page; lower first. */
  order: z.number().default(0),
  /**
   * Detail-page copy. Every field is optional, so a flavour can be listed
   * before its long-form copy has been written.
   */
  summary: z.string().optional(),
  taste: z.string().optional(),
  aroma: z.string().optional(),
  /** How it is usually served, e.g. "Panas", "Dingin". */
  servedAs: z.array(z.string()).optional(),
  /** Menu ideas for the detail page. */
  usage: z.array(z.string()).optional(),
});

/**
 * One shot in a market slide. A market shows up to four, cross-fading through
 * them as its run goes on, so the photography carries the pitch instead of a
 * single still.
 */
export const marketPhotoSchema = z.object({
  image: z.string(),
  imageAlt: z.string().optional(),
  /**
   * CSS `object-position` for shots whose subject sits off-centre once the
   * frame crops them, e.g. `center 62%`. Defaults to `center`.
   */
  focal: z.string().optional(),
});

/**
 * One market the home hero routes to, rendered as a full-bleed slide.
 *
 * The slide carries the whole pitch for that audience — kicker, promise, art
 * and its own CTAs — so the old buried audience row is no longer needed.
 */
export const marketSchema = z.object({
  /** Anchor slug: the slide gets `id="hero-panel-<slug>"`, which the nav links to. */
  slug: z.string(),
  /** Short label for the selector above the slides, e.g. "Maklon". */
  tabLabel: z.string(),
  /** Eyebrow that names the audience. */
  kicker: z.string(),
  title: z.string(),
  body: z.string(),
  /** One to four shots. The first is the one that loads eagerly. */
  photos: z.array(marketPhotoSchema).min(1).max(4),
  primary: ctaSchema,
  secondary: ctaSchema.optional(),
});

export const heroSchema = z.object({
  /** Small brand label above the product stage, e.g. "T'RASA by KHAN-Aroma". */
  stageLabel: z.string(),
  headline: z.string(),
  subheadline: z.string(),
  /**
   * The audience router: one slide per market, in the order they should be
   * seen. This order also drives the selector and the header nav.
   */
  markets: z.array(marketSchema).min(1),
  marketCarousel: z.object({
    autoAdvance: z.boolean().default(true),
    /**
     * The whole run for one market. A market showing three photos divides it
     * evenly, so 9000 ms is about three seconds a shot.
     */
    intervalMs: z.number().default(9000),
  }),
  /**
   * The pack shelf below the router. It advances too, but only where it has to
   * — a phone, where the row does not fit — and it holds while the router is
   * still on screen, so the two never animate over each other.
   *
   * The packs themselves are not listed here: they are the `products`
   * collection, read through `getCatalogue()`, so the shelf, the T'RASA band
   * and the product pages all show one list.
   */
  carousel: z.object({
    autoAdvance: z.boolean().default(true),
    intervalMs: z.number().default(3500),
  }),
});

export const seoSchema = z.object({
  title: z.string(),
  description: z.string(),
});

/**
 * The Experience Centre band: the B2B differentiator, carried by the copy the
 * client supplied and by the order a session actually runs in.
 */
export const experienceCentreSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  /** Client-supplied copy, kept verbatim. */
  body: z.string(),
  /** What a session covers, in the order it happens. */
  steps: z.array(z.string()).min(1),
  /** `marketPhotoSchema` is the same shape: image path, alt, optional focal. */
  photo: marketPhotoSchema.optional(),
  primary: ctaSchema,
});

/**
 * The T'RASA band. It refers to the hero's flavours by slug instead of
 * restating them, so the pack art, the tint and the order CTA are declared
 * exactly once — in `hero.products`.
 */
export const trasaSpotlightSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string(),
  /** Slugs drawn from `hero.products`. Unknown slugs are skipped. */
  flavourSlugs: z.array(z.string()).min(1),
  primary: ctaSchema,
  /** The marketplace link, still a placeholder until the store URL exists. */
  secondary: ctaSchema.optional(),
});

/** One titled point in a `pointGrid`. */
export const pointSchema = z.object({
  title: z.string(),
  body: z.string(),
});

/**
 * A grid of short, titled points. The "Keunggulan KHAN" credibility row on the
 * home page and the "what you get" grid on the Maklon page are the same shape,
 * so they share one schema and one component, differing only by tone.
 *
 * Deliberately claim-free: no halal statement may appear in one of these until
 * a certificate number and issuing body are confirmed, because the live site
 * still says "on proses".
 */
export const pointGridSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  points: z.array(pointSchema).min(1),
});

/** The bottom-of-page exit: the same three audiences, one button each. */
export const closingCtaSchema = z.object({
  title: z.string(),
  body: z.string().optional(),
  actions: z.array(ctaSchema).min(1),
});

/**
 * The opener for an inner page: eyebrow, `h1`, promise and the two calls to
 * action. Deliberately typographic — the photography we own is portrait and
 * the home hero already spends it, so an inner page opens on type instead of
 * on a second crop of the same photo.
 */
export const pageIntroSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string(),
  primary: ctaSchema.optional(),
  secondary: ctaSchema.optional(),
});

/**
 * The T'RASA partnership offer: a booth, an investment figure and the support
 * that comes with it. It is the same block on `/trasa/` and on `/reseller/`,
 * so the figure and the supporting lines are written down once.
 */
export const franchiseSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  /** The investment figure, kept as its own field so it can be set large. */
  amount: z.string(),
  amountNote: z.string().optional(),
  /** Supporting lines, in the order they should be read. */
  points: z.array(z.string()).min(1),
  /** The booth photograph. Still to be supplied — the block renders without it. */
  photo: marketPhotoSchema.optional(),
  primary: ctaSchema,
});

/**
 * Straight body copy: an optional eyebrow and heading over a run of
 * paragraphs. Used for the company story, the vision statement and the privacy
 * policy — pages whose whole content is prose rather than cards or a grid.
 */
export const proseSchema = z.object({
  kicker: z.string().optional(),
  title: z.string().optional(),
  paragraphs: z.array(z.string()).min(1),
});

/**
 * The contact band's copy. The details themselves — address, email, the four
 * WhatsApp numbers, the socials — are read from `site.yaml` rather than being
 * repeated here, so there is one place to change a phone number.
 */
export const contactSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  /** Closes the block, e.g. "We reply during working hours". */
  note: z.string().optional(),
});

/** The order the work happens in, one numbered step at a time. */
export const processSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  steps: z.array(z.object({ title: z.string(), body: z.string() })).min(1),
});

/**
 * The flavour catalogue as cards. It refers to `hero.products` by slug for the
 * same reason the home spotlight band does: the pack art, the flavour note and
 * the order CTA are declared once, and a new flavour appears everywhere by
 * being added to that one list.
 */
export const flavourGridSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  /** Slugs drawn from `hero.products`. Unknown slugs are skipped. */
  flavourSlugs: z.array(z.string()).min(1),
});

/** The questions the sales team is asked most often. */
export const faqSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  items: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
});

/**
 * Page singletons, one file per locale: `src/content/pages/{locale}/{slug}.yaml`
 *
 * Every block below the SEO pair is optional, so a page declares only the
 * sections it actually has. The blocks are shared between pages on purpose:
 * the home page's router, the Maklon page and later routes are built from the
 * same handful of shapes.
 */
export const pageSchema = z.object({
  seo: seoSchema,
  hero: heroSchema.optional(),
  intro: pageIntroSchema.optional(),
  prose: proseSchema.optional(),
  /** The vision statement, set apart from the story that precedes it. */
  vision: proseSchema.optional(),
  offer: pointGridSchema.optional(),
  process: processSchema.optional(),
  experienceCentre: experienceCentreSchema.optional(),
  trasaSpotlight: trasaSpotlightSchema.optional(),
  flavours: flavourGridSchema.optional(),
  franchise: franchiseSchema.optional(),
  trustSignals: pointGridSchema.optional(),
  contact: contactSchema.optional(),
  faq: faqSchema.optional(),
  closingCta: closingCtaSchema.optional(),
});

/**
 * One customer logo for the hero marquee.
 *
 * The logo is optional on purpose: until the real marks arrive the marquee
 * sets the name in type, so no invented logo ever ships and the build never
 * breaks on a missing file.
 */
export const clientSchema = z.object({
  name: z.string(),
  logo: z.string().optional(),
});

/**
 * A top-level navigation item.
 *
 * `panel` turns the item into a dropdown and names which slice of the catalogue
 * fills it. The products themselves are read from the collection rather than
 * listed here, so adding a product never means editing the navigation.
 */
export const navItemSchema = z.object({
  label: z.string(),
  href: z.string(),
  /** Fills the dropdown from the catalogue rather than from this file. */
  panel: z.enum(["products", "drinks"]).optional(),
  /** Explicit dropdown links, for a section that is not a product line. */
  children: z
    .array(z.object({ label: z.string(), href: z.string() }))
    .optional(),
});

export const whatsappTargetSchema = z.object({
  display: z.string(),
  /** International format, digits only, e.g. 6281128013122 */
  number: z.string(),
});

export const siteSchema = z.object({
  brand: z.object({
    legalName: z.string(),
    shortName: z.string(),
    trasaName: z.string(),
    tagline: z.string(),
    logoLockup: z.string(),
    trasaLockup: z.string().optional(),
  }),
  contact: z.object({
    email: z.string(),
    address: z.string(),
    openingHours: z.string().optional(),
    whatsapp: z.object({
      general: whatsappTargetSchema,
      b2b: whatsappTargetSchema,
      b2c: whatsappTargetSchema,
      reseller: whatsappTargetSchema,
    }),
  }),
  social: z.object({
    instagram: z.string(),
    linkedin: z.string(),
  }),
  marketplace: z.object({
    /** Empty string means "not published yet". */
    shopee: z.string(),
    tokopedia: z.string(),
  }),
  /**
   * The customer logos in the hero marquee. Defaulted to empty so the hero
   * still renders if the list is cleared.
   */
  clients: z.array(clientSchema).default([]),
  nav: z.object({
    id: z.array(navItemSchema),
    en: z.array(navItemSchema),
  }),
});

export type Cta = z.infer<typeof ctaSchema>;
export type ProductData = z.infer<typeof productSchema>;
/** A catalogue entry: the flavour plus the slug taken from its filename. */
export type Product = ProductData & { slug: string };
export type Market = z.infer<typeof marketSchema>;
export type MarketPhoto = z.infer<typeof marketPhotoSchema>;
export type HeroContent = z.infer<typeof heroSchema>;
export type PageIntroContent = z.infer<typeof pageIntroSchema>;
export type ProseContent = z.infer<typeof proseSchema>;
export type ContactContent = z.infer<typeof contactSchema>;
export type PointGridContent = z.infer<typeof pointGridSchema>;
export type ProcessContent = z.infer<typeof processSchema>;
export type ExperienceCentreContent = z.infer<typeof experienceCentreSchema>;
export type TrasaSpotlightContent = z.infer<typeof trasaSpotlightSchema>;
export type FlavourGridContent = z.infer<typeof flavourGridSchema>;
export type FranchiseContent = z.infer<typeof franchiseSchema>;
export type FaqContent = z.infer<typeof faqSchema>;
export type ClosingCtaContent = z.infer<typeof closingCtaSchema>;
export type ClientLogo = z.infer<typeof clientSchema>;
export type SiteContent = z.infer<typeof siteSchema>;
export type PageContent = z.infer<typeof pageSchema>;
