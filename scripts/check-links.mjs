#!/usr/bin/env node
/**
 * Post-build sanity check: walks every generated HTML file and verifies that all
 * internal links and asset references resolve inside `dist/`.
 */
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

async function walk(directory) {
  const { readdir } = await import('node:fs/promises');
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(full) : Promise.resolve(full.endsWith('.html') ? [full] : []);
    }),
  );

  return files.flat();
}

async function exists(target) {
  const candidates = [target, `${target}.html`, path.join(target, 'index.html')];

  for (const candidate of candidates) {
    try {
      await stat(candidate);
      return true;
    } catch {
      /* try the next candidate */
    }
  }

  return false;
}

const pages = await walk(dist);
const missing = new Map();
const checked = new Set();

for (const page of pages) {
  const html = await readFile(page, 'utf8');
  const refs = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)].map((match) => match[1]);

  for (const ref of refs) {
    if (ref.startsWith('//') || checked.has(ref)) continue;
    checked.add(ref);

    const target = path.join(dist, ref);
    if (!(await exists(target))) {
      if (!missing.has(ref)) missing.set(ref, []);
      missing.get(ref).push(path.relative(dist, page));
    }
  }
}

console.log(`Checked ${pages.length} HTML files and ${checked.size} unique internal references.`);

if (missing.size === 0) {
  console.log('✓ No broken internal links.');
} else {
  console.error(`✖ ${missing.size} broken reference(s):`);
  for (const [ref, sources] of missing) {
    console.error(`  ${ref}  ←  ${sources.slice(0, 3).join(', ')}`);
  }
  process.exitCode = 1;
}
