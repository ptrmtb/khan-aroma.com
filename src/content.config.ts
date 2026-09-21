import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";

import { pageSchema, siteSchema } from "./content/schemas";

/**
 * Page singletons. One file per locale, so editors never scroll past a
 * language they do not speak: `src/content/pages/id/home.yaml`.
 * Entry ids are `id/home` and `en/home`.
 */
const pages = defineCollection({
  loader: glob({ base: "./src/content/pages", pattern: "**/*.yaml" }),
  schema: pageSchema,
});

/** Global brand, contact, marketplace and navigation data. */
const site = defineCollection({
  loader: glob({ base: "./src/content/site", pattern: "*.yaml" }),
  schema: siteSchema,
});

export const collections = { pages, site };
