#!/usr/bin/env node
/**
 * Check `public/admin/config.yml` against the content it claims to describe.
 *
 * The CMS config is a second copy of the content model, so it drifts behind
 * `src/content/schemas.ts`. The failure is quiet and one-directional: an
 * editor only sees the fields the config declares. Sveltia preserves unknown
 * keys, so nothing breaks — the field simply becomes invisible, and the next
 * save can leave it stale.
 *
 * So the thing worth checking is "does the config know every key that is
 * actually in the content", not "does the config parse".
 *
 *   node scripts/cms-audit.mjs
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { parse } from "yaml";

const CONFIG = "public/admin/config.yml";
const CONTENT = "src/content";

/** Sveltia's config uses anchors/aliases heavily; lift the safety cap. */
const config = parse(readFileSync(CONFIG, "utf8"), { maxAliasCount: -1 });

const problems = [];

/** Every configured source: an exact file, or a folder of entries. */
const entries = [];

for (const collection of config.collections ?? []) {
  for (const file of collection.files ?? []) {
    entries.push({ path: file.file, fields: file.fields, label: `${collection.name}/${file.name}` });
  }

  if (collection.folder) {
    const folder = collection.folder.replace(/^\//, "");
    entries.push({ folder, fields: collection.fields, label: collection.name });
  }
}

/** All YAML files under src/content, relative to the repo root. */
function walk(dir) {
  const files = [];

  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = statSync(full);

    if (stat.isDirectory()) files.push(...walk(full));
    else if (/\.ya?ml$/.test(name)) files.push(full);
  }

  return files;
}

const contentFiles = walk(CONTENT);

// ---------------------------------------------------------------- coverage
for (const entry of entries) {
  if (entry.path && !existsSync(entry.path)) {
    problems.push(`config points at a missing file: ${entry.path} (${entry.label})`);
  }

  if (entry.folder && !existsSync(entry.folder)) {
    problems.push(`config points at a missing folder: ${entry.folder}`);
  }
}

const fieldIndex = new Map(
  entries.filter((entry) => entry.path).map((entry) => [entry.path, entry]),
);

const folderIndex = entries.filter((entry) => entry.folder);

function entryFor(file) {
  if (fieldIndex.has(file)) return fieldIndex.get(file);

  return folderIndex.find((entry) => file.startsWith(`${entry.folder}/`));
}

// ------------------------------------------------------------- key matching
const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Compare a content value with the field definitions that describe it.
 * Only content keys missing from the config are reported: a configured field
 * the content does not use is normal for optional blocks.
 */
function compareField(value, field, file, trail) {
  if (!field) return;

  if (Array.isArray(value)) {
    if (Array.isArray(field.fields)) {
      value.forEach((item, index) =>
        walkContent(item, field.fields, file, `${trail}[${index}].`),
      );
    }

    return;
  }

  walkContent(value, field.fields, file, trail);
}

function walkContent(value, fields, file, trail) {
  if (!Array.isArray(fields)) return;

  const byName = new Map(fields.filter((field) => field.name).map((field) => [field.name, field]));

  if (Array.isArray(value)) return;

  if (isObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      const field = byName.get(key);

      if (!field) {
        problems.push(`${file}: "${trail}${key}" is not declared in the CMS config`);
        continue;
      }

      compareField(child, field, file, `${trail}${key}.`);
    }
  }
}

for (const file of contentFiles) {
  const entry = entryFor(file);

  if (!entry) {
    problems.push(`${file}: not covered by any CMS collection`);
    continue;
  }

  const data = parse(readFileSync(file, "utf8"), { maxAliasCount: -1 }) ?? {};

  walkContent(data, entry.fields, file, "");
}

// ------------------------------------------------------------------ report
if (problems.length > 0) {
  console.error(`cms-audit: ${problems.length} problem(s)`);

  for (const problem of [...new Set(problems)]) {
    console.error(`  - ${problem}`);
  }

  process.exit(1);
}

console.log(
  `cms-audit: ${contentFiles.length} content files, ${entries.length} configured sources, 0 problems`,
);
