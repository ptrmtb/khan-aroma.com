#!/usr/bin/env node
/**
 * Fetches and normalises the raster assets we borrow from the current
 * WordPress site. Product packshots already live in src/media/products and are
 * left untouched — Astro optimises them at build time.
 *
 * Usage:
 *   node scripts/media.mjs           # only fetch what is missing
 *   node scripts/media.mjs --force   # re-download and re-normalise everything
 */
import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import sharp from "sharp";

const WP = "https://www.khan-aroma.com/wp-content/uploads";

/**
 * Wikimedia Commons placeholder art for the home market carousel. Only free
 * (CC BY) files are pulled, and only as stand-ins until commissioned
 * photography exists — see src/media/markets/CREDITS.md for attribution and
 * the list of shots still missing. Special:FilePath hands back a scaled
 * thumbnail so we never download an 8k original.
 */
const COMMONS = (file, width = 2400) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=${width}`;

const MANIFEST = [
  {
    url: `${WP}/2025/08/logo-khan-horizontal.png`,
    dest: "src/media/brand/logo-khan-horizontal.png",
    width: 800,
    format: "png",
  },
  {
    url: `${WP}/2025/07/logo-trasa-original.png`,
    dest: "src/media/brand/logo-trasa.png",
    width: 600,
    format: "png",
  },
  {
    url: `${WP}/2025/10/TRASA-DRINK-PRODUCTS_darkened.webp`,
    dest: "src/media/trasa/hero-poster.webp",
    width: 1920,
    format: "webp",
  },
  {
    url: `${WP}/2025/08/pabrik-1.webp`,
    dest: "src/media/facility/pabrik-1.webp",
    width: 1400,
    format: "webp",
  },
  {
    url: `${WP}/2025/08/Kemitraan-1.webp`,
    dest: "src/media/partners/kemitraan-1.webp",
    width: 1400,
    format: "webp",
  },
  // The T'RASA ready-to-drink line. These six are the only products the live
  // site brands T'RASA; the 1 kg packs are KHAN-Aroma. Portrait 2:3, and the
  // filenames here are the slugs the `products` collection uses, so the two
  // stay in step.
  ...[
    ["coklat-klasik", "nomor-8-scaled"],
    ["kopi-susu-aren", "nomor-4-scaled"],
    ["matcha-strawberry", "nomor-6-scaled"],
    ["taro-senja-ungu", "nomor-7-scaled"],
    ["teh-segar-hijau", "nomor-3-scaled"],
    ["teh-serai-tropis", "nomor-2-scaled"],
  ].map(([slug, file]) => ({
    url: `${WP}/2025/10/${file}.webp`,
    dest: `src/media/trasa/drinks/${slug}.webp`,
    width: 1200,
    format: "webp",
  })),
  // Coffee beans and popping boba, numbered like the rest of the 2025 range.
  //
  // These four originals are promotional graphics, not product shots: each one
  // carries a KHAN logo, a "BEANS/BOBA" label, a QR code and a phone number
  // that is not one of ours. `extract` crops to the pouch so none of that
  // chrome reaches the site. Replace the originals with clean packshots and the
  // crop can go.
  ...[
    ["beans/arabica", "18-Arabica-01-new"],
    ["beans/special-blend", "17-Special-Blend-01-new"],
    ["boba/mango", "23-Mango-01-new"],
    ["boba/strawberry", "22-Strawberry-01-new"],
  ].map(([dest, file]) => ({
    url: `${WP}/2025/09/${file}.webp`,
    dest: `src/media/products/${dest}.webp`,
    width: 1000,
    format: "webp",
    extract: { left: 340, top: 180, width: 680, height: 820 },
  })),
  // Landscape facility and workshop shots, for the About and Experience Centre
  // pages. The one we already had (`pabrik-1`) is only ever used in a portrait
  // crop, so these two are the first wide production imagery we own.
  {
    url: `${WP}/2025/08/pabrik-2.webp`,
    dest: "src/media/facility/pabrik-2.webp",
    width: 1600,
    format: "webp",
  },
  {
    url: `${WP}/2025/08/pabrik-3.webp`,
    dest: "src/media/facility/pabrik-3.webp",
    width: 1600,
    format: "webp",
  },
  {
    url: `${WP}/2025/08/about-hero-1b.webp`,
    dest: "src/media/facility/about-hero.webp",
    width: 1600,
    format: "webp",
  },
  // Placeholder art for the market carousel. Only one borrowed file is left:
  // the split treatment shipped as the default, and the other two slides now
  // use our own photography. Replace this one before launch — see
  // src/media/markets/CREDITS.md for attribution.
  {
    url: COMMONS("Tasty_Coffee_lab_cupping_Izhevsk_2025.jpg"),
    dest: "src/media/markets/b2b-lab.webp",
    width: 2400,
    format: "webp",
  },
];

const force = process.argv.includes("--force");

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

for (const item of MANIFEST) {
  if (!force && (await exists(item.dest))) {
    console.log(`skip   ${item.dest}`);
    continue;
  }

  process.stdout.write(`fetch  ${item.dest} ... `);

  const response = await fetch(item.url);

  if (!response.ok) {
    console.error(`GAGAL (${response.status}) ${item.url}`);
    process.exitCode = 1;
    continue;
  }

  const input = Buffer.from(await response.arrayBuffer());
  await mkdir(dirname(item.dest), { recursive: true });

  let pipeline = sharp(input).rotate();

  // Some originals are promotional graphics with a logo, a QR code and a
  // contact row drawn around the product. Cropping first keeps that chrome out
  // of the page.
  if (item.extract) {
    pipeline = pipeline.extract(item.extract);
  }

  pipeline = pipeline.resize({ width: item.width, withoutEnlargement: true });

  pipeline =
    item.format === "png"
      ? pipeline.png({ compressionLevel: 9 })
      : pipeline.webp({ quality: 82 });

  const output = await pipeline.toBuffer();
  await writeFile(item.dest, output);

  console.log(`ok (${(output.length / 1024).toFixed(0)} KB)`);
}
