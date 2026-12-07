#!/usr/bin/env node
/**
 * Seeds placeholder imagery from Unsplash into the Astro content bundles.
 *
 * Images are written *next to* the entry that uses them, which is what lets
 * Astro's `image()` helper optimise every asset at build time.
 *
 * Usage:
 *   node --env-file=.env scripts/fetch-unsplash.mjs [--force] [--track-downloads] [--dry-run]
 *
 * - `--force`           re-download files that already exist
 * - `--track-downloads` also ping the Unsplash download endpoint (API guideline,
 *                       costs one request per image — mind the demo rate limit)
 * - `--dry-run`         only report what would be downloaded
 */
import { mkdir, writeFile, stat, readFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const TRACK = args.has('--track-downloads');
const DRY_RUN = args.has('--dry-run');

// `--only banner-1.jpg,story.jpg` repairs specific files without re-spending
// the whole Unsplash request budget.
const onlyIndex = process.argv.indexOf('--only');
const ONLY =
  onlyIndex > -1 && process.argv[onlyIndex + 1]
    ? process.argv[onlyIndex + 1]
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)
    : [];

const IMAGE_PARAMS = 'w=1600&q=78&fm=jpg&fit=max&crop=entropy';

/** Crop presets matched to the reference layout (banner 5:2, tiles 3:4, promo 1:1). */
const CROP = {
  wide: 'w=2200&h=880&fit=crop&q=78&fm=jpg',
  portrait: 'w=900&h=1200&fit=crop&q=78&fm=jpg',
  square: 'w=1000&h=1000&fit=crop&q=78&fm=jpg',
};

const content = (collection, slug, file = 'cover.jpg') =>
  `src/content/${collection}/${slug}/${file}`;

const settingsImage = (file) => `src/content/settings/${file}`;

/** Each pool costs ONE search request; targets pick different photos from it. */
const POOLS = [
  {
    query: 'matcha latte',
    targets: [
      { file: content('departments', 'khan-beverage'), crop: 'wide' },
      { file: content('categories', 'blended-powder'), crop: 'portrait' },
      { file: content('products', 'matcha-latte'), crop: 'square' },
      { file: content('products', 'pure-matcha'), crop: 'square' },
      { file: content('products', 'taro-latte'), crop: 'square' },
      { file: content('recipes', 'es-matcha-latte') },
      { file: settingsImage('banner-2.jpg'), crop: 'wide', pick: 5 },
    ],
  },
  {
    query: 'bubble tea boba',
    targets: [
      { file: content('categories', 'toppings'), crop: 'portrait' },
      { file: content('products', 'popping-boba-mango'), crop: 'square' },
      { file: content('products', 'popping-boba-strawberry'), crop: 'square' },
      { file: content('products', 'milk-tea'), crop: 'square' },
      { file: content('recipes', 'brown-sugar-boba-latte') },
      { file: content('recipes', 'taro-milk-tea') },
      { file: content('articles', 'tips-membuka-kedai-boba') },
    ],
  },
  {
    query: 'iced coffee milk',
    targets: [
      { file: content('categories', 'coffee'), crop: 'portrait' },
      { file: content('products', 'arabica'), crop: 'square' },
      { file: content('products', 'special-blend'), crop: 'square' },
      { file: content('products', 'spray-dried-coffee'), crop: 'square' },
      { file: content('products', 'creamer'), crop: 'square' },
      { file: content('products', 'frappe-base'), crop: 'square' },
      { file: content('recipes', 'kopi-susu-gula-aren') },
      { file: content('recipes', 'pandan-coconut-latte') },
      { file: settingsImage('promo-recipes.jpg'), crop: 'square', pick: 5 },
    ],
  },
  {
    query: 'chocolate drink glass',
    targets: [
      { file: content('products', 'dark-chocolate'), crop: 'square' },
      { file: content('products', 'milky-chocolate'), crop: 'square' },
      { file: content('recipes', 'es-cokelat-creamy') },
    ],
  },
  {
    query: 'fruit tea iced drink',
    targets: [
      { file: content('categories', 'fruit-tea'), crop: 'portrait' },
      { file: content('products', 'lemon-tea'), crop: 'square' },
      { file: content('products', 'lemongrass-tea'), crop: 'square' },
      { file: content('products', 'lychee-tea'), crop: 'square' },
      { file: content('products', 'mango-tea'), crop: 'square' },
      { file: content('products', 'jasmine-tea'), crop: 'square' },
      { file: content('products', 'berry-tea'), crop: 'square' },
      { file: content('products', 'peach-tea'), crop: 'square' },
      { file: content('recipes', 'passion-fruit-tea') },
      { file: content('recipes', 'strawberry-yogurt-fizz') },
      { file: content('recipes', 'lychee-mojito-mocktail') },
    ],
  },
  {
    query: 'syrup bottle honey',
    targets: [
      { file: content('categories', 'syrup'), crop: 'portrait' },
      { file: content('products', 'fruit-syrup'), crop: 'square' },
      { file: content('products', 'coffee-syrup'), crop: 'square' },
      { file: content('products', 'mint-syrup'), crop: 'square' },
    ],
  },
  {
    query: 'coconut drink',
    targets: [{ file: content('products', 'coconut-candy'), crop: 'square' }],
  },
  {
    query: 'yogurt drink',
    targets: [{ file: content('products', 'yoghurt'), crop: 'square' }],
  },
  {
    query: 'wagyu beef',
    targets: [
      { file: content('departments', 'khan-food'), crop: 'wide' },
      { file: content('categories', 'omigyu'), crop: 'portrait' },
      { file: content('products', 'omi-wagyu-heritage'), crop: 'square' },
    ],
  },
  {
    query: 'tomato sauce',
    targets: [
      { file: content('categories', 'paradiso-tomato'), crop: 'portrait' },
      { file: content('products', 'whole-peeled-tomatoes'), crop: 'square' },
      { file: content('products', 'tomato-sauce'), crop: 'square' },
      { file: content('products', 'tomato-puree'), crop: 'square' },
      { file: content('products', 'tomato-paste'), crop: 'square' },
    ],
  },
  {
    query: 'cafe interior coffee shop',
    targets: [
      { file: settingsImage('contact-hero.jpg'), crop: 'wide' },
      { file: content('articles', 'strategi-promo-minuman') },
      { file: settingsImage('promo-business.jpg'), crop: 'square', pick: 2 },
    ],
  },
  {
    query: 'barista making coffee',
    targets: [
      { file: settingsImage('business.jpg'), crop: 'wide' },
      { file: content('articles', 'menu-development-kafe') },
    ],
  },
  {
    query: 'baking ingredients flat lay',
    targets: [
      { file: settingsImage('story.jpg'), crop: 'square' },
      { file: content('articles', 'serbuk-vs-sirup') },
      { file: content('articles', 'cara-menyimpan-bahan-baku') },
    ],
  },
  {
    query: 'food factory production',
    targets: [
      { file: settingsImage('about-hero.jpg'), crop: 'wide' },
      { file: settingsImage('about-gallery-1.jpg') },
    ],
  },
  {
    query: 'food laboratory testing',
    targets: [
      { file: settingsImage('about-story.jpg') },
      { file: settingsImage('about-gallery-2.jpg') },
      { file: content('articles', 'sertifikasi-halal-bpom') },
    ],
  },
  {
    query: 'business team meeting',
    targets: [
      { file: settingsImage('about-gallery-3.jpg') },
      { file: settingsImage('business-hero.jpg'), crop: 'wide' },
    ],
  },
  {
    query: 'colorful drinks flat lay',
    targets: [
      { file: content('articles', 'tren-minuman-2026') },
      { file: settingsImage('banner-1.jpg'), crop: 'wide', pick: 1 },
      { file: settingsImage('promo-articles.jpg'), crop: 'square', pick: 2 },
    ],
  },
  {
    query: 'calculator finance notebook',
    targets: [{ file: content('articles', 'cara-menghitung-hpp-minuman') }],
  },
];

/* --------------------------------- runtime -------------------------------- */

if (!ACCESS_KEY) {
  console.error(
    '✖ UNSPLASH_ACCESS_KEY is not set.\n' +
      '  Add it to .env and run: node --env-file=.env scripts/fetch-unsplash.mjs',
  );
  process.exit(1);
}

const headers = {
  Authorization: `Client-ID ${ACCESS_KEY}`,
  'Accept-Version': 'v1',
};

const CREDITS_FILE = 'src/data/image-credits.json';

async function fileExists(relativePath) {
  try {
    await stat(path.join(ROOT, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function searchPhotos(query) {
  const url = new URL('https://api.unsplash.com/search/photos');
  url.searchParams.set('query', query);
  url.searchParams.set('per_page', '12');
  url.searchParams.set('orientation', 'landscape');
  url.searchParams.set('content_filter', 'high');

  const response = await fetch(url, { headers });

  if (response.status === 403 || response.status === 429) {
    throw new Error(
      `rate limit reached (${response.status}). Demo apps allow 50 requests/hour — retry later or use a production key.`,
    );
  }

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  const payload = await response.json();

  return payload.results ?? [];
}

async function readExistingCredits() {
  try {
    const raw = await readFile(path.join(ROOT, CREDITS_FILE), 'utf8');
    const parsed = JSON.parse(raw);

    return Array.isArray(parsed.images) ? parsed.images : [];
  } catch {
    return [];
  }
}

const credits = await readExistingCredits();
const creditIndex = new Map(credits.map((entry) => [entry.file, entry]));
const missing = [];
let downloaded = 0;
let skipped = 0;

for (const pool of POOLS) {
  const targets = pool.targets
    .map((target, index) => ({ target, index }))
    .filter(({ target }) => ONLY.length === 0 || ONLY.includes(path.basename(target.file)));

  if (targets.length === 0) continue;

  if (DRY_RUN) {
    console.log(`• ${pool.query} → ${targets.length} image(s)`);
    continue;
  }

  let photos;

  try {
    photos = await searchPhotos(pool.query);
  } catch (error) {
    console.error(`✖ "${pool.query}": ${error.message}`);
    missing.push(...targets.map(({ target }) => target.file));
    continue;
  }

  if (photos.length === 0) {
    console.warn(`… no results for "${pool.query}"`);
    missing.push(...targets.map(({ target }) => target.file));
    continue;
  }

  for (const { target, index: targetIndex } of targets) {
    const destination = path.join(ROOT, target.file);

    if (!FORCE && (await fileExists(target.file))) {
      skipped += 1;
      continue;
    }

    const pick = target.pick ?? targetIndex;
    const photo = photos[pick % photos.length];
    const imageUrl = `${photo.urls.raw}&${target.crop ? CROP[target.crop] : IMAGE_PARAMS}`;

    try {
      const response = await fetch(imageUrl);

      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
      }

      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, Buffer.from(await response.arrayBuffer()));

      if (TRACK && photo.links?.download_location) {
        await fetch(photo.links.download_location, { headers });
      }

      downloaded += 1;

      const attribution = {
        file: target.file,
        query: pool.query,
        photographer: photo.user?.name ?? 'Unknown',
        photographerUrl: `${photo.user?.links?.html ?? 'https://unsplash.com'}?utm_source=khan_aroma&utm_medium=referral`,
        photoUrl: `${photo.links?.html ?? 'https://unsplash.com'}?utm_source=khan_aroma&utm_medium=referral`,
      };

      creditIndex.set(attribution.file, attribution);
      credits.push(attribution);

      console.log(`✓ ${target.file} — ${attribution.photographer}`);
    } catch (error) {
      console.error(`✖ ${target.file}: ${error.message}`);
      missing.push(target.file);
    }
  }
}

if (!DRY_RUN) {
  const unique = [...new Map(credits.map((entry) => [entry.file, entry])).values()];
  unique.sort((a, b) => a.file.localeCompare(b.file));

  await mkdir(path.join(ROOT, 'src/data'), { recursive: true });
  await writeFile(
    path.join(ROOT, CREDITS_FILE),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), images: unique }, null, 2)}\n`,
    'utf8',
  );

  console.log(
    `\nDone: ${downloaded} downloaded, ${skipped} skipped, ${unique.length} credits written to ${CREDITS_FILE}.`,
  );

  if (missing.length > 0) {
    console.error(`\n✖ ${missing.length} image(s) still missing:\n  ${missing.join('\n  ')}`);
    process.exitCode = 1;
  }
}
