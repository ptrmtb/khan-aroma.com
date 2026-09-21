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
  // Placeholder art for the market carousel (full-bleed slides need landscape
  // originals; the in-house shots are portrait). Replace before launch.
  {
    url: COMMONS("Tasty_Coffee_lab_cupping_Izhevsk_2025.jpg"),
    dest: "src/media/markets/b2b-lab.webp",
    width: 2400,
    format: "webp",
  },
  {
    url: COMMONS("Cardboard_boxes_by_Henry_S%C3%B6derlund.jpg"),
    dest: "src/media/markets/reseller-boxes.webp",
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

  let pipeline = sharp(input)
    .rotate()
    .resize({ width: item.width, withoutEnlargement: true });

  pipeline =
    item.format === "png"
      ? pipeline.png({ compressionLevel: 9 })
      : pipeline.webp({ quality: 82 });

  const output = await pipeline.toBuffer();
  await writeFile(item.dest, output);

  console.log(`ok (${(output.length / 1024).toFixed(0)} KB)`);
}
