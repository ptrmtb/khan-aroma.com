// src\content.config.ts
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

/**
 * Content model shared by Astro and Sveltia CMS (`public/admin/config.yml`).
 *
 * Every entry is stored as a page bundle: `src/content/<collection>/<slug>/index.<locale>.md`.
 * Media uploaded through the CMS lands inside that same folder, which is what
 * allows Astro's `image()` helper to optimise it at build time.
 */

const LOCALES = ["id", "en"] as const;
const localeSchema = z.enum(LOCALES);

/**
 * Astro's glob loader derives an entry id from the *folder* name when the file
 * is called `index.*`, which makes `index.id.md` and `index.en.md` collide.
 * Keeping the full file name as the id guarantees one entry per locale.
 */
const bundleLoader = (base: string, extension: "md" | "json" = "md") =>
  glob({
    pattern: `**/index.*.${extension}`,
    base,
    generateId: ({ entry }) =>
      entry.replace(new RegExp(`\\.${extension}$`), ""),
  });

const ctaSchema = z.object({
  label: z.string(),
  href: z.string(),
});

const seoSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
  })
  .default({});

const specSchema = z.object({
  label: z.string(),
  value: z.string(),
});

/* -------------------------------------------------------------------------- */
/* Navigation — CMS-owned labels, duplicated across locales                    */
/* -------------------------------------------------------------------------- */

const navItemSchema = z.object({
  label: z.string(),
  href: z.string().startsWith("/"),
});

export const contentCollections = {
  /** Departments — top level of the product catalogue. */
  departments: defineCollection({
    loader: bundleLoader("./src/content/departments"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        slug: z.string(),
        title: z.string(),
        description: z.string(),
        cover: image(),
        coverAlt: z.string().default(""),
        order: z.number().default(0),
      }),
  }),

  /** Product categories — each belongs to one department. */
  categories: defineCollection({
    loader: bundleLoader("./src/content/categories"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        slug: z.string(),
        title: z.string(),
        description: z.string(),
        cover: image(),
        coverAlt: z.string().default(""),
        icon: z.string().default("sparkles"),
        order: z.number().default(0),
        hidden: z.boolean().default(false),
        department: z.string(),
      }),
  }),

  /** "Our Clients" logo wall — one JSON bundle per client, media beside it. */
  clients: defineCollection({
    loader: bundleLoader("./src/content/clients", "json"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        slug: z.string(),
        name: z.string(),
        logo: image().optional(),
        order: z.number().default(0),
      }),
  }),

  products: defineCollection({
    loader: bundleLoader("./src/content/products"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        slug: z.string(),
        title: z.string(),
        category: z.string(),
        excerpt: z.string(),
        cover: image(),
        coverAlt: z.string().default(""),
        gallery: z.array(image()).default([]),
        highlights: z.array(z.string()).default([]),
        specs: z.array(specSchema).default([]),
        applications: z.array(z.string()).default([]),
        composition: z.array(z.string()).default([]),
        packaging: z.string().optional(),
        featured: z.boolean().default(false),
        hidden: z.boolean().default(false),
        order: z.number().default(0),
        updatedDate: z.coerce.date().optional(),
        seo: seoSchema,
      }),
  }),

  recipes: defineCollection({
    loader: bundleLoader("./src/content/recipes"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        slug: z.string(),
        title: z.string(),
        category: z.string(),
        excerpt: z.string(),
        cover: image(),
        coverAlt: z.string().default(""),
        prepTime: z.string().default("5"),
        servings: z.string().default("1"),
        difficulty: z.enum(["easy", "medium", "advanced"]).default("easy"),
        ingredients: z
          .array(
            z.object({
              item: z.string(),
              amount: z.string().default(""),
            }),
          )
          .default([]),
        steps: z.array(z.string()).default([]),
        products: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        featured: z.boolean().default(false),
        order: z.number().default(0),
        seo: seoSchema,
      }),
  }),

  articles: defineCollection({
    loader: bundleLoader("./src/content/articles"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        slug: z.string(),
        title: z.string(),
        excerpt: z.string(),
        cover: image(),
        coverAlt: z.string().default(""),
        category: z
          .enum(["news", "tips", "trends", "business"])
          .default("news"),
        author: z.string().default("KHAN-Aroma Team"),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        featured: z.boolean().default(false),
        tags: z.array(z.string()).default([]),
        seo: seoSchema,
      }),
  }),

  /** Long-form legal pages rendered from Markdown. */
  pages: defineCollection({
    loader: glob({
      pattern: "*.*.md",
      base: "./src/content/pages",
      generateId: ({ entry }) => entry.replace(/\.md$/, ""),
    }),
    schema: z.object({
      locale: localeSchema,
      slug: z.string(),
      title: z.string(),
      description: z.string().default(""),
      updatedDate: z.coerce.date().optional(),
    }),
  }),
};

/* -------------------------------------------------------------------------- */
/* Singletons — site-wide settings, edited through Sveltia CMS                */
/* -------------------------------------------------------------------------- */

const settingsLoader = (pattern: string) =>
  glob({ pattern, base: "./src/content/settings" });

export const singletons = {
  siteSettings: defineCollection({
    loader: settingsLoader("site.*.json"),
    schema: z.object({
      locale: localeSchema,
      brandName: z.string(),
      tagline: z.string(),
      description: z.string(),
      phone: z.string(),
      whatsapp: z.string(),
      email: z.string(),
      address: z.string(),
      hours: z.string(),
      mapsUrl: z.string().default(""),
      socials: z
        .array(
          z.object({
            platform: z.string(),
            url: z.string(),
          }),
        )
        .default([]),
      footerNote: z.string().default(""),

      nav: z.array(navItemSchema).default([]),
    }),
  }),

  homePage: defineCollection({
    loader: settingsLoader("home.*.json"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,

        /* Reference: homepage banner carousel (5:2 desktop + optional 1:1 mobile artwork, dots). */
        slides: z
          .array(
            z.object({
              image: image(),
              imageMobile: image().optional(),
              imageAlt: z.string().default(""),
              title: z.string().default(""),
              subtitle: z.string().default(""),
              cta: ctaSchema.optional(),
            }),
          )
          .default([]),

        /* Reference: "Our Story" — two-column copy + artwork + certification row. */
        story: z.object({
          title: z.string(),
          paragraphs: z.array(z.string()).default([]),
          image: image(),
          imageAlt: z.string().default(""),
          imageBack: image().optional(),
          imageBackAlt: z.string().default(""),
          certifications: z
            .array(
              z.object({
                name: z.string(),
                logo: image().optional(),
              }),
            )
            .default([]),
          cta: ctaSchema,
        }),

        /* Product-in-use reel: portrait video card beside copy (poster + click-to-play). */
        videoFeature: z.object({
          eyebrow: z.string().default(""),
          title: z.string(),
          caption: z.string(),
          poster: image(),
          posterAlt: z.string().default(""),
          cta: ctaSchema.optional(),
        }),

        /* Reference: full-bleed band with an overlapping white card. */
        businessCta: z.object({
          title: z.string(),
          description: z.string(),
          image: image(),
          imageAlt: z.string().default(""),
          cta: ctaSchema,
        }),

        /* Partnership banner: contained split card, tinted copy panel + product line-up. */
        partner: z.object({
          eyebrow: z.string().default(""),
          tagline: z.string(),
          caption: z.string(),
          image: image(),
          imageAlt: z.string().default(""),
          cta: ctaSchema,
        }),

        /* Reference: three square promo cards (Articles / Recipes / Menu Development). */
        promos: z
          .array(
            z.object({
              title: z.string(),
              description: z.string().default(""),
              image: image(),
              href: z.string(),
            }),
          )
          .default([]),

        /* Our extra: trust numbers band. */
        stats: z
          .array(z.object({ value: z.string(), label: z.string() }))
          .default([]),

        /* Section heading for the client logo wall. */
        headings: z.object({ clients: z.string() }),
      }),
  }),

  aboutPage: defineCollection({
    loader: settingsLoader("about.*.json"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        hero: z.object({
          eyebrow: z.string(),
          title: z.string(),
          description: z.string(),
          image: image(),
          imageAlt: z.string().default(""),
        }),
        story: z.object({
          title: z.string(),
          paragraphs: z.array(z.string()).default([]),
          image: image(),
          imageAlt: z.string().default(""),
        }),
        milestones: z
          .array(
            z.object({
              year: z.string(),
              title: z.string(),
              description: z.string(),
            }),
          )
          .default([]),
        values: z
          .array(z.object({ title: z.string(), description: z.string() }))
          .default([]),
        whyUs: z
          .array(z.object({ title: z.string(), description: z.string() }))
          .default([]),
        certifications: z
          .array(
            z.object({ name: z.string(), description: z.string().default("") }),
          )
          .default([]),
        gallery: z.array(image()).default([]),
        cta: z.object({
          title: z.string(),
          description: z.string(),
          primaryCta: ctaSchema,
          secondaryCta: ctaSchema,
        }),
      }),
  }),

  distributorPage: defineCollection({
    loader: settingsLoader("distributor.*.json"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        hero: z.object({
          eyebrow: z.string(),
          title: z.string(),
          description: z.string(),
          image: image(),
          imageAlt: z.string().default(""),
          primaryCta: ctaSchema,
        }),
        models: z
          .array(
            z.object({
              title: z.string(),
              description: z.string(),
              features: z.array(z.string()).default([]),
            }),
          )
          .default([]),
        process: z
          .array(z.object({ title: z.string(), description: z.string() }))
          .default([]),
        specialties: z
          .array(z.object({ title: z.string(), description: z.string() }))
          .default([]),
        cta: z.object({
          title: z.string(),
          description: z.string(),
          primaryCta: ctaSchema,
          secondaryCta: ctaSchema,
        }),
      }),
  }),

  menuDevelopmentPage: defineCollection({
    loader: settingsLoader("menu-development.*.json"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        hero: z.object({
          eyebrow: z.string(),
          title: z.string(),
          description: z.string(),
          image: image(),
          imageAlt: z.string().default(""),
          primaryCta: ctaSchema,
        }),
        models: z
          .array(
            z.object({
              title: z.string(),
              description: z.string(),
              features: z.array(z.string()).default([]),
            }),
          )
          .default([]),
        process: z
          .array(z.object({ title: z.string(), description: z.string() }))
          .default([]),
        specialties: z
          .array(z.object({ title: z.string(), description: z.string() }))
          .default([]),
        cta: z.object({
          title: z.string(),
          description: z.string(),
          primaryCta: ctaSchema,
          secondaryCta: ctaSchema,
        }),
      }),
  }),

  contactPage: defineCollection({
    loader: settingsLoader("contact.*.json"),
    schema: ({ image }) =>
      z.object({
        locale: localeSchema,
        hero: z.object({
          eyebrow: z.string(),
          title: z.string(),
          description: z.string(),
          image: image(),
          imageAlt: z.string().default(""),
        }),
        offices: z
          .array(
            z.object({
              name: z.string(),
              address: z.string(),
              phone: z.string().default(""),
              mapsUrl: z.string().default(""),
            }),
          )
          .default([]),
        formNote: z.string().default(""),
      }),
  }),
};

/** Astro expects every collection — content types and singletons — here. */
export const collections = {
  ...contentCollections,
  ...singletons,
};
