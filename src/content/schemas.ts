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
 * A flavour on the hero stage. The six T'RASA 1 kg packs are the real
 * catalogue, shown as cut-out physical objects rather than flat mockups.
 */
export const productSchema = z.object({
  name: z.string(),
  slug: z.string(),
  note: z.string().optional(),
  /** Cut-out packshot, `/media/products/cutout/<slug>.webp`. */
  image: z.string(),
  imageAlt: z.string().optional(),
  /** Flavour colour: drives the bloom behind the pack and the active tab rule. */
  tint: z.string(),
  /** Contextual order CTA shown while this flavour is on stage. */
  cta: ctaSchema,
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
   */
  carousel: z.object({
    autoAdvance: z.boolean().default(true),
    intervalMs: z.number().default(3500),
  }),
  products: z.array(productSchema).min(1),
});

export const seoSchema = z.object({
  title: z.string(),
  description: z.string(),
});

/** Page singletons, one file per locale: `src/content/pages/{locale}/{slug}.yaml` */
export const pageSchema = z.object({
  seo: seoSchema,
  hero: heroSchema.optional(),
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
  nav: z.object({
    id: z.array(z.object({ label: z.string(), href: z.string() })),
    en: z.array(z.object({ label: z.string(), href: z.string() })),
  }),
});

export type Cta = z.infer<typeof ctaSchema>;
export type Product = z.infer<typeof productSchema>;
export type Market = z.infer<typeof marketSchema>;
export type HeroContent = z.infer<typeof heroSchema>;
export type SiteContent = z.infer<typeof siteSchema>;
export type PageContent = z.infer<typeof pageSchema>;
