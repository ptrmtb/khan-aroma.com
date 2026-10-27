import { getCollection } from "astro:content";

import type { Product } from "../content/schemas";
import type { Locale } from "./i18n";

/**
 * The product catalogue, per locale.
 *
 * Products live in their own collection, one file per product per locale, so
 * the filename is the slug: `src/content/products/id/dark-chocolate.yaml`
 * becomes `{ slug: "dark-chocolate", … }`. Every page that shows a product —
 * the home shelf, the T'RASA band, the flavour grid and the product pages —
 * reads them through here, so a product is only ever written down once.
 *
 * Sorted by each entry's `order`, so the shelf, the tabs and the list page all
 * come out in the same sequence.
 */
export async function getCatalogue(
  locale: Locale,
  filter: CatalogueFilter = {},
): Promise<Product[]> {
  const entries = await getCollection("products", ({ id }) =>
    id.startsWith(`${locale}/`),
  );

  return entries
    .map((entry) => ({
      ...entry.data,
      slug: entry.id.slice(locale.length + 1),
    }))
    .filter((product) => !filter.brand || product.brand === filter.brand)
    .sort((a, b) => a.order - b.order);
}

export interface CatalogueFilter {
  /**
   * Restrict to one brand. KHAN-Aroma sells ingredients (powders, beans, boba);
   * T'RASA is the ready-to-drink line. Omit for the whole catalogue.
   */
  brand?: Product["brand"];
}

/** One flavour by slug, or `undefined` if it does not exist in this locale. */
export async function getProduct(
  locale: Locale,
  slug: string,
): Promise<Product | undefined> {
  const catalogue = await getCatalogue(locale);

  return catalogue.find((product) => product.slug === slug);
}
