import type { Product } from "../content/schemas";

/**
 * The KHAN-Aroma product lines, in the order they are shown everywhere: the
 * navigation panels, the catalogue page and the hero shelf.
 *
 * A product's own `category` field decides which line it belongs to — this list
 * only fixes the order, so a new line is added here as well as in content.
 *
 * The names are product-line names rather than descriptions, so they are kept
 * verbatim in both locales, the same way the tagline is.
 */
export const PRODUCT_LINES = [
    "Premium Powder",
    "Premium Beans",
    "Popping Boba",
] as const;

/**
 * The line the home shelf shows. It is the spearhead range — the six 1 kg packs
 * — and the only line shot as cut-outs, which is what lets a shelf of them read
 * as a row of objects rather than a mix of packs and photographs.
 */
export const FEATURED_LINE = "Premium Powder";

/** The single line the T'RASA drinks sit in. */
export const DRINKS_LINE = "Ready to Drink";

export interface ProductLine {
    line: string;
    products: Product[];
}

/**
 * Groups a catalogue into its lines, in `PRODUCT_LINES` order. Empty lines are
 * dropped, and a category that is not in `PRODUCT_LINES` still appears — with
 * its own name, at the end — so a new category can never make products vanish
 * from the catalogue page.
 */
export function groupByLine(products: Product[]): ProductLine[] {
    const listed = new Set<string>(PRODUCT_LINES);

    const known = PRODUCT_LINES.map((line) => ({
        line,
        products: products.filter((product) => product.category === line),
    })).filter((group) => group.products.length > 0);

    const unlisted = products.filter((product) => !listed.has(product.category));
    const unlistedNames = [...new Set(unlisted.map((product) => product.category))].sort();

    return [
        ...known,
        ...unlistedNames.map((line) => ({
            line,
            products: unlisted.filter((product) => product.category === line),
        })),
    ];
}
