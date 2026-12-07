#!/usr/bin/env node
/**
 * Verifies that every local image referenced by the content layer actually
 * exists on disk — before Astro throws a raw `ImageNotFound` stack trace.
 *
 * Runs as part of `pnpm build`. Exit code 1 lists each broken reference with the
 * exact command to repair it.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'src/content');
const IMAGE_REF = /^(?:\.\/)?[\w][\w ./-]*\.(?:jpe?g|png|webp|avif|svg)$/i;

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) return walk(full);
      return /\.(md|json|ya?ml)$/i.test(entry.name) ? [full] : [];
    }),
  );

  return files.flat();
}

const exists = async (file) => {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
};

const relative = (file) => path.relative(ROOT, file);

const files = await walk(CONTENT_DIR);
const missing = new Map();
const checked = new Set();
const existsCache = new Map();

for (const file of files) {
  const text = await readFile(file, 'utf8');
  const baseDir = path.dirname(file);

  for (const match of text.matchAll(/"([^"\n]+)"/g)) {
    const value = match[1];

    if (!IMAGE_REF.test(value) || value.startsWith('http')) continue;

    const resolved = path.resolve(baseDir, value);
    const key = relative(resolved);

    checked.add(key);

    if (!existsCache.has(key)) {
      existsCache.set(key, await exists(resolved));
    }

    if (!existsCache.get(key)) {
      if (!missing.has(key)) missing.set(key, []);
      const source = relative(file);
      if (!missing.get(key).includes(source)) missing.get(key).push(source);
    }
  }
}

console.log(`Checked ${files.length} content files, ${checked.size} image references.`);

if (missing.size === 0) {
  console.log('✓ All referenced media exists.');
  process.exit(0);
}

console.error(`\n✖ ${missing.size} referenced image(s) are missing:\n`);

for (const [file, sources] of missing) {
  console.error(`  ${file}`);
  console.error(`    referenced by: ${sources.join(', ')}`);
}

console.error(`
How to fix:
  • Restore committed media:        git checkout -- src/content
  • Re-download placeholders:       pnpm seed:images
  • Repair specific files only:     pnpm seed:images -- --only ${[...missing.keys()]
    .map((file) => path.basename(file))
    .slice(0, 3)
    .join(',')}
  • Or upload the image through the CMS (/admin) so it lands next to the entry.
`);

process.exit(1);
