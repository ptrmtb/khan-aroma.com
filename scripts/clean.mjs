#!/usr/bin/env node
/**
 * Removes build + content-layer caches. Use it when Astro keeps serving stale
 * content (e.g. `ImageNotFound` / `LocalImageUsedWrongly` after pulling new
 * content, media or schemas).
 */
import { rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const targets = ['.astro', 'dist', 'node_modules/.astro', '.wrangler'];

for (const target of targets) {
  await rm(path.join(root, target), { recursive: true, force: true });
  console.log(`✓ removed ${target}`);
}

console.log('\nCaches cleared. Run `pnpm dev` or `pnpm build` again.');
