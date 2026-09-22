import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";

import { pageSchema, productSchema, siteSchema } from "./content/schemas";

/**
 * Page singletons. One file per locale, so editors never scroll past a
 * language they do not speak: `src/content/pages/id/home.yaml`.
 * Entry ids are `id/home` and `en/home`.
 */
const pages = defineCollection({
  loader: glob({ base: "./src/content/pages", pattern: "**/*.yaml" }),
  schema: pageSchema,
});

/**
 * The flavour catalogue. One file per flavour per locale, so the filename is
 * the slug and a flavour is never renamed by editing a field:
 * `src/content/products/id/dark-chocolate.yaml` → `id/dark-chocolate`.
 */
const products = defineCollection({
  loader: glob({ base: "./src/content/products", pattern: "**/*.yaml" }),
  schema: productSchema,
});

/** Global brand, contact, marketplace and navigation data. */
const site = defineCollection({
  loader: glob({ base: "./src/content/site", pattern: "*.yaml" }),
  schema: siteSchema,
});

export const collections = { pages, products, site };
