#!/usr/bin/env node
/**
 * Regenerate the product catalogue from one table.
 *
 * The catalogue grew from ten retail SKUs to the client's full portfolio
 * (docs/KHAN_Website_Positioning_and_Content_Direction.pptx, slide 6). Hand-
 * editing a hundred small YAML files to add `division`, `line` and `status` is
 * a good way to lose one, so the table below is the source of truth and this
 * script writes both locales from it.
 *
 * Existing detail copy is preserved: a SKU that already has a YAML file keeps
 * its summary, taste, aroma, serving ideas, image and order CTA. Only the
 * taxonomy fields are rewritten.
 *
 *   node scripts/seed-products.mjs
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse, stringify } from "yaml";

const ROOT = "src/content/products";

/** slug, name (id), name (en), line, tint, note (id), note (en), options */
const BLENDED = [
  ["dark-chocolate", "Dark Chocolate", "Dark Chocolate", "Blended Powder", "#4a2c1a", "Cokelat pekat", "Rich dark chocolate", { range: "Premium Powder", featured: true }],
  ["matcha-latte", "Matcha Latte", "Matcha Latte", "Blended Powder", "#2f6b3c", "Matcha lembut", "Smooth matcha latte", { range: "Premium Powder", featured: true }],
  ["milky-chocolate", "Milky Chocolate", "Milky Chocolate", "Blended Powder", "#6b4a2f", "Cokelat susu", "Creamy milk chocolate"],
  ["pure-matcha", "Pure Matcha", "Pure Matcha", "Blended Powder", "#3f7a45", "Matcha murni", "Pure green tea matcha"],
  ["taro-latte", "Taro Latte", "Taro Latte", "Blended Powder", "#8b6bb1", "Taro ungu", "Purple taro latte"],
  ["coconut-candy", "Coconut Candy", "Coconut Candy", "Blended Powder", "#d9bfa0", "Kelapa manis", "Sweet coconut"],
  ["yoghurt", "Yoghurt", "Yoghurt", "Blended Powder", "#c9b8a6", "Yoghurt segar", "Fresh yoghurt"],
  ["milk-tea", "Milk Tea", "Milk Tea", "Blended Powder", "#a97142", "Teh susu", "Classic milk tea"],
  ["creamer", "Creamer", "Creamer", "Blended Powder", "#e8dcc8", "Krimer netral", "Neutral creamer"],
  ["frappe-base", "Frappe Base", "Frappe Base", "Blended Powder", "#b9a58f", "Dasar frappe", "Frappe base"],
];

const TEA = [
  ["lemon-tea", "Lemon Tea", "Lemon Tea", "Tea-Based Powder", "#8fb339", "Teh lemon segar", "Fresh lemon tea", { range: "Premium Powder", featured: true }],
  ["lemongrass-tea", "Lemongrass Tea", "Lemongrass Tea", "Tea-Based Powder", "#1f5e3a", "Serai wangi", "Fragrant lemongrass", { range: "Premium Powder", featured: true }],
  ["lychee-tea", "Lychee Tea", "Lychee Tea", "Tea-Based Powder", "#9e1b22", "Leci manis", "Sweet lychee", { range: "Premium Powder", featured: true }],
  ["mango-tea", "Mango Tea", "Mango Tea", "Tea-Based Powder", "#e8912b", "Mangga matang", "Ripe mango", { range: "Premium Powder", featured: true }],
  ["jasmine-tea", "Jasmine Tea", "Jasmine Tea", "Tea-Based Powder", "#7a9b4a", "Melati harum", "Fragrant jasmine"],
  ["black-tea", "Black Tea", "Black Tea", "Tea-Based Powder", "#7a3b2e", "Teh hitam pekat", "Bold black tea"],
  ["berry-tea", "Berry Tea", "Berry Tea", "Tea-Based Powder", "#8e2b4a", "Buah beri", "Mixed berries"],
  ["peach-tea", "Peach Tea", "Peach Tea", "Tea-Based Powder", "#e08a5b", "Persik manis", "Sweet peach"],
];

const TOPPINGS = [
  ["boba-mango", "Popping Boba Mango", "Popping Boba Mango", "Toppings", "#e8912b", "Boba mangga", "Mango popping boba", { range: "Popping Boba", featured: true, presentation: "photo" }],
  ["boba-strawberry", "Popping Boba Strawberry", "Popping Boba Strawberry", "Toppings", "#b3344a", "Boba stroberi", "Strawberry popping boba", { range: "Popping Boba", featured: true, presentation: "photo" }],
  ["freeze-dried-fruit", "Freeze-Dried Fruit", "Freeze-Dried Fruit", "Toppings", "#c2452f", "Buah kering beku", "Freeze-dried fruit"],
  ["silky-pudding", "Silky Pudding", "Silky Pudding", "Toppings", "#c9a26b", "Puding lembut", "Silky pudding"],
];

const COFFEE = [
  ["arabica", "Arabica", "Arabica", "Coffee", "#6b4a2f", "Aroma harum, rasa halus", "Fragrant, smooth", { range: "Premium Beans", featured: true, presentation: "photo" }],
  ["special-blend", "Special Blend", "Special Blend", "Coffee", "#4a3527", "Blend house KHAN", "KHAN house blend", { range: "Premium Beans", featured: true, presentation: "photo" }],
  ["robusta", "Robusta", "Robusta", "Coffee", "#4a3527", "Bold dan pekat", "Bold and strong"],
  ["arabica-ground", "Arabica Ground", "Arabica Ground", "Coffee", "#6b4a2f", "Arabica giling", "Ground arabica"],
  ["robusta-ground", "Robusta Ground", "Robusta Ground", "Coffee", "#4a3527", "Robusta giling", "Ground robusta"],
  ["spray-dried-coffee", "Spray-Dried Coffee", "Spray-Dried Coffee", "Coffee", "#7a5a3a", "Kopi instan", "Instant coffee"],
];

const FRUIT = [
  ["fruit-vegetable-concentrate", "Fruit & Vegetable Concentrate", "Fruit & Vegetable Concentrate", "Fruit-Based", "#d1592e", "Konsentrat buah", "Fruit concentrate", { status: "coming-soon" }],
  ["fruit-jam", "Fruit Jam", "Fruit Jam", "Fruit-Based", "#b3364c", "Selai buah", "Fruit jam", { status: "coming-soon" }],
  ["fruit-puree", "Fruit Puree", "Fruit Puree", "Fruit-Based", "#d97a2e", "Puree buah", "Fruit puree", { status: "coming-soon" }],
];

const SYRUP = [
  ["fruit-syrup", "Fruit Syrup", "Fruit Syrup", "Syrup", "#d1592e", "Sirup buah", "Fruit syrup", { status: "coming-soon" }],
  ["coffee-syrup", "Coffee Syrup", "Coffee Syrup", "Syrup", "#5a3a26", "Sirup kopi", "Coffee syrup", { status: "coming-soon" }],
  ["mint-syrup", "Mint Syrup", "Mint Syrup", "Syrup", "#3f7a5a", "Sirup mint", "Mint syrup", { status: "coming-soon" }],
];

const FOOD = [
  ["omigyu", "Omigyu", "Omigyu", "Omigyu", "#8c2f2a", "Omi Wagyu Heritage", "Omi Wagyu Heritage", { presentation: "photo" }],
  ["whole-peeled-tomatoes", "Whole Peeled Tomatoes", "Whole Peeled Tomatoes", "Paradiso Tomato", "#b23a2b", "Tomat kupas utuh", "Whole peeled in juice"],
  ["tomato-sauce", "Tomato Sauce", "Tomato Sauce", "Paradiso Tomato", "#c1442c", "Saus tomat", "Tomato sauce"],
  ["tomato-puree", "Tomato Puree", "Tomato Puree", "Paradiso Tomato", "#c9502f", "Puree tomat", "Tomato puree"],
  ["tomato-paste", "Tomato Paste", "Tomato Paste", "Paradiso Tomato", "#a83a24", "Pasta tomat", "Tomato paste"],
  ["granola-muesli", "Granola & Muesli", "Granola & Muesli", "Granola & Muesli", "#b0803f", "Granola renyah", "Crunchy granola"],
  ["yoghurt-topping", "Yoghurt Topping", "Yoghurt Topping", "Granola & Muesli", "#e0cfae", "Topping yoghurt", "Yoghurt topping"],
  ["smoothie-bowl-topping", "Smoothie Bowl Topping", "Smoothie Bowl Topping", "Granola & Muesli", "#c98b52", "Topping smoothie bowl", "Smoothie bowl topping"],
  ["iqf-strawberry", "IQF Strawberry", "IQF Strawberry", "IQF Fruits", "#b8233a", "Stroberi beku", "Frozen strawberry"],
  ["iqf-blackberry", "IQF Blackberry", "IQF Blackberry", "IQF Fruits", "#4a2340", "Blackberry beku", "Frozen blackberry"],
  ["iqf-blueberry", "IQF Blueberry", "IQF Blueberry", "IQF Fruits", "#3a2f5e", "Blueberry beku", "Frozen blueberry"],
  ["iqf-mixed-berry", "IQF Mixed Berry", "IQF Mixed Berry", "IQF Fruits", "#7a2b4a", "Beri campur beku", "Frozen mixed berries"],
];

/** T'RASA drinks keep their existing entries; only the taxonomy is normalised. */
const TRASA = [
  ["coklat-klasik", "Coklat Klasik T’Rasa", "Coklat Klasik T’Rasa", "#4a2c1a"],
  ["kopi-susu-aren", "Kopi Susu Aren T’Rasa", "Kopi Susu Aren T’Rasa", "#6b4a2f"],
  ["matcha-strawberry", "Matcha Strawberry T’Rasa", "Matcha Strawberry T’Rasa", "#8e2b4a"],
  ["taro-senja-ungu", "Taro Senja Ungu", "Taro Senja Ungu", "#8b6bb1"],
  ["teh-segar-hijau", "Teh Segar Hijau Merekah", "Teh Segar Hijau Merekah", "#3f7a45"],
  ["teh-serai-tropis", "Teh Serai Tropis", "Teh Serai Tropis", "#1f5e3a"],
];

const LOCALES = ["id", "en"];

function readExisting(slug) {
  const found = {};

  for (const locale of LOCALES) {
    const path = `${ROOT}/${locale}/${slug}.yaml`;
    if (existsSync(path)) {
      found[locale] = parse(readFileSync(path, "utf8")) ?? {};
    }
  }

  return found;
}

/** Detail fields worth carrying over from the previous catalogue. */
const DETAIL = [
  "summary",
  "taste",
  "aroma",
  "servedAs",
  "usage",
  "specs",
  "cta",
  "image",
  "imageAlt",
];

function build(slug, names, line, tint, notes, options, order) {
  const previous = readExisting(slug);
  const entries = {};

  for (const locale of LOCALES) {
    const old = previous[locale] ?? {};
    const entry = {
      brand: options.brand ?? "khan",
      division: options.division ?? "beverage",
      name: names[locale],
      note: notes[locale],
      line,
      ...(options.range ? { range: options.range } : {}),
      status: options.status ?? "available",
      presentation: old.presentation ?? options.presentation ?? "cutout",
      ...(old.image ? { image: old.image } : {}),
      ...(old.imageAlt ? { imageAlt: old.imageAlt } : {}),
      tint,
      ...(old.cta ? { cta: old.cta } : {}),
      order,
      featured: options.featured ?? false,
    };

    for (const key of DETAIL) {
      if (old[key] !== undefined) {
        entry[key] = old[key];
      }
    }

    // `presentation` is the one detail field we deliberately normalise.
    entry.presentation = old.presentation ?? options.presentation ?? "cutout";

    entries[locale] = entry;
  }

  return entries;
}

const table = [
  ...BLENDED.map((row) => ({ row, division: "beverage" })),
  ...TEA.map((row) => ({ row, division: "beverage" })),
  ...TOPPINGS.map((row) => ({ row, division: "beverage" })),
  ...COFFEE.map((row) => ({ row, division: "beverage" })),
  ...FRUIT.map((row) => ({ row, division: "beverage" })),
  ...SYRUP.map((row) => ({ row, division: "beverage" })),
  ...FOOD.map((row) => ({ row, division: "food" })),
];

let order = 10;
let written = 0;

for (const { row, division } of table) {
  const [slug, idName, enName, line, tint, idNote, enNote, options = {}] = row;
  const entries = build(
    slug,
    { id: idName, en: enName },
    line,
    tint,
    { id: idNote, en: enNote },
    { ...options, division },
    order,
  );

  for (const locale of LOCALES) {
    mkdirSync(`${ROOT}/${locale}`, { recursive: true });
    writeFileSync(
      `${ROOT}/${locale}/${slug}.yaml`,
      stringify(entries[locale], { lineWidth: 0 }),
    );
    written += 1;
  }

  order += 2;
}

for (const [slug, idName, enName, tint] of TRASA) {
  const entries = build(
    slug,
    { id: idName, en: enName },
    "Ready to Drink",
    tint,
    { id: "Minuman siap saji", en: "Ready to drink" },
    { brand: "trasa", presentation: "photo" },
    order,
  );

  for (const locale of LOCALES) {
    writeFileSync(
      `${ROOT}/${locale}/${slug}.yaml`,
      stringify(entries[locale], { lineWidth: 0 }),
    );
    written += 1;
  }

  order += 2;
}

console.log(`products: ${table.length + TRASA.length}, files written: ${written}`);
