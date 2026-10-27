import type { Product } from "../content/schemas";

/**
 * The KHAN catalogue taxonomy, in display order.
 *
 * Two divisions, each with its own lines — the client's wording from the
 * positioning deck. `Premium Powder`, `Premium Beans` and `Popping Boba` are
 * not lines any more: they are the retail grouping shown as a badge on the
 * cards, which is why they live on each product's `range` field instead.
 *
 * Product-line names are names, not descriptions, so they are kept verbatim in
 * both locales — the same rule as the tagline.
 */
export const DIVISIONS = [
  {
    key: "beverage",
    label: "KHAN Beverage",
    lines: [
      "Blended Powder",
      "Tea-Based Powder",
      "Toppings",
      "Coffee",
      "Fruit-Based",
      "Syrup",
    ],
  },
  {
    key: "food",
    label: "KHAN Food",
    lines: [
      "Omigyu",
      "Paradiso Tomato",
      "Granola & Muesli",
      "IQF Fruits",
    ],
  },
] as const;

/** Every line, in the order they are shown across the site. */
export const PRODUCT_LINES: string[] = DIVISIONS.flatMap((division) => [
  ...division.lines,
]);

/** The archived T'RASA ready-to-drink line. */
export const TRASA_LINE = "Ready to Drink";

/** Lines that are announced but not yet orderable. */
export const COMING_SOON_LINES = ["Fruit-Based", "Syrup"];

export interface ProductLine {
  line: string;
  products: Product[];
}

/** The lines belonging to one division, in display order. */
export function linesForDivision(
  division: (typeof DIVISIONS)[number]["key"],
): readonly string[] {
  return DIVISIONS.find((entry) => entry.key === division)?.lines ?? [];
}

/**
 * Groups a catalogue into its lines, in `PRODUCT_LINES` order. Empty lines are
 * dropped, and a line that is not in the taxonomy still appears — with its own
 * name, at the end — so a new category can never make products vanish.
 */
export function groupByLine(
  products: Product[],
  lines: readonly string[] = PRODUCT_LINES,
): ProductLine[] {
  const listed = new Set<string>(lines);

  const known = lines
    .map((line) => ({
      line,
      products: products.filter((product) => product.line === line),
    }))
    .filter((group) => group.products.length > 0);

  const unlisted = products.filter((product) => !listed.has(product.line));
  const unlistedNames = [...new Set(unlisted.map((product) => product.line))].sort();

  return [
    ...known,
    ...unlistedNames.map((line) => ({
      line,
      products: unlisted.filter((product) => product.line === line),
    })),
  ];
}
