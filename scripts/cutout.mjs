#!/usr/bin/env node
/**
 * Post-processes the RGBA PNGs produced by scripts/cutout.py.
 *
 * For every pack it:
 *   1. trims the transparent border,
 *   2. scales the pouch to one shared height so the shelf looks believable,
 *   3. exports a web-ready WebP with alpha, and
 *   4. adds it to QA contact sheets (on white, and on magenta to expose halos).
 *
 * Usage:
 *   node scripts/cutout.mjs
 *   node scripts/cutout.mjs --staging /tmp/khan-cutouts --height 1400
 */
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const args = process.argv.slice(2);

/** Read `--name value`, falling back to a default. */
function flag(name, fallback) {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const STAGING = flag("staging", "/tmp/khan-cutouts");
const OUT_DIR = flag("out", "src/media/products/cutout");
const QA_DIR = flag("qa", ".cutout-qa");
const TARGET_HEIGHT = Number(flag("height", 900));
const TRIM_THRESHOLD = Number(flag("trim-threshold", 12));
const THUMB_HEIGHT = 260;

const files = (await readdir(STAGING))
  .filter((file) => file.endsWith(".png"))
  .sort();

if (files.length === 0) {
  console.error(`No staged PNGs in ${STAGING}. Run scripts/cutout.py first.`);
  process.exit(1);
}

await mkdir(OUT_DIR, { recursive: true });
await mkdir(QA_DIR, { recursive: true });

/** Trim transparent edges, then normalise the pouch to TARGET_HEIGHT. */
async function normalise(file) {
  const trimmed = await sharp(path.join(STAGING, file))
    .trim({ threshold: TRIM_THRESHOLD })
    .png()
    .toBuffer();

  return sharp(trimmed)
    .resize({
      height: TARGET_HEIGHT,
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

const report = [];

for (const file of files) {
  const slug = path.basename(file, ".png");
  const normalised = await normalise(file);

  const { width, height } = await sharp(normalised).metadata();

  await sharp(normalised)
    .webp({ quality: 88, alphaQuality: 90, effort: 6 })
    .toFile(path.join(OUT_DIR, `${slug}.webp`));

  report.push({ slug, width, height });
  console.log(`${slug.padEnd(18)} ${width}x${height}`);
}

/** Lay the packshots out in a row on the given background. */
async function contactSheet(name, background) {
  const thumbs = [];

  for (const file of files) {
    const trimmed = await sharp(path.join(STAGING, file))
      .trim({ threshold: TRIM_THRESHOLD })
      .resize({
        height: THUMB_HEIGHT,
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer();

    const meta = await sharp(trimmed).metadata();
    thumbs.push({ buffer: trimmed, width: meta.width ?? THUMB_HEIGHT });
  }

  const gap = 24;
  const totalWidth = thumbs.reduce(
    (sum, thumb) => sum + thumb.width + gap,
    gap,
  );
  const totalHeight = THUMB_HEIGHT + gap * 2;

  let x = gap;
  const composites = thumbs.map((thumb) => {
    const layer = { input: thumb.buffer, left: x, top: gap };
    x += thumb.width + gap;
    return layer;
  });

  await sharp({
    create: {
      width: totalWidth,
      height: totalHeight,
      channels: 3,
      background,
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(QA_DIR, `${name}.png`));

  console.log(`qa sheet -> ${path.join(QA_DIR, `${name}.png`)}`);
}

await contactSheet("on-white", { r: 255, g: 255, b: 255 });
await contactSheet("on-magenta", { r: 255, g: 0, b: 255 });

await writeFile(
  path.join(QA_DIR, "report.json"),
  JSON.stringify(report, null, 2),
);
