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

export const panelSchema = z.object({
  id: z.enum(["produk", "maklon", "reseller"]),
  /** Label on the audience switcher chip. */
  chipLabel: z.string(),
  kicker: z.string(),
  title: z.string(),
  body: z.string(),
  highlightsLabel: z.string().optional(),
  highlights: z.array(z.string()).default([]),
  /** Path in `/media/...` form, as written by the CMS. */
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  ctaPrimary: ctaSchema,
  ctaSecondary: ctaSchema.optional(),
});

export const heroSchema = z.object({
  eyebrow: z.string(),
  title: z.string(),
  subtitle: z.string(),
  /** Optional full-bleed background for the centered desktop composition. */
  backdrop: z.string().optional(),
  /** Accessible label for the audience switcher group. */
  chipsLabel: z.string(),
  panels: z.array(panelSchema).min(1),
  rail: z.object({
    label: z.string(),
    hint: z.string().optional(),
    items: z.array(
      z.object({
        name: z.string(),
        note: z.string().optional(),
        image: z.string(),
      }),
    ),
  }),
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
export type Panel = z.infer<typeof panelSchema>;
export type HeroContent = z.infer<typeof heroSchema>;
export type SiteContent = z.infer<typeof siteSchema>;
export type PageContent = z.infer<typeof pageSchema>;
