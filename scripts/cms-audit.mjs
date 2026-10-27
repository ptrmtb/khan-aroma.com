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
const warnings = [];

/** Locales declared by the CMS; empty when i18n is not configured. */
const locales = config.i18n?.locales ?? [];

/** Expand a `{{locale}}` path template into one path per locale. */
function expandLocale(template) {
  return template.includes("{{locale}}")
    ? locales.map((locale) => template.replaceAll("{{locale}}", locale))
    : [template];
}

/** Every configured source: an exact file (per locale), or a folder. */
const entries = [];

for (const collection of config.collections ?? []) {
  for (const file of collection.files ?? []) {
    for (const filePath of expandLocale(file.file)) {
      entries.push({
        path: filePath,
        template: file.file,
        fields: file.fields,
        label: `${collection.name}/${file.name}`,
        i18n: Boolean(collection.i18n && file.i18n),
      });
    }
  }

  if (collection.folder) {
    const folder = collection.folder.replace(/^\//, "");
    entries.push({
      folder,
      fields: collection.fields,
      label: collection.name,
      i18n: Boolean(collection.i18n),
    });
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

// -------------------------------------------------------- translation parity
const topKeys = (value) => Object.keys(value ?? {}).sort();

/** Every object key path, with array items collapsed onto `[]`. */
function collectKeyPaths(value, trail = "", out = new Set()) {
  if (Array.isArray(value)) {
    for (const item of value) {
      if (isObject(item)) collectKeyPaths(item, `${trail}[]`, out);
    }

    return out;
  }

  if (!isObject(value)) return out;

  for (const [key, child] of Object.entries(value)) {
    const keyPath = trail ? `${trail}.${key}` : key;
    out.add(keyPath);
    collectKeyPaths(child, keyPath, out);
  }

  return out;
}

for (const collection of config.collections ?? []) {
  if (!collection.i18n) continue;

  // Paired file collections: one entry per page, one file per locale.
  for (const file of collection.files ?? []) {
    const paths = expandLocale(file.file);
    if (paths.length < 2) continue;

    const datas = paths.map((filePath) =>
      existsSync(filePath)
        ? (parse(readFileSync(filePath, "utf8"), { maxAliasCount: -1 }) ?? {})
        : null,
    );

    const [base, basePath] = [datas[0], paths[0]];
    if (!base) continue;

    datas.slice(1).forEach((data, index) => {
      const otherPath = paths[index + 1];

      if (!data) {
        problems.push(`${otherPath}: missing translation for ${basePath} (${file.name})`);
        return;
      }

      const baseKeys = topKeys(base);
      const otherKeys = topKeys(data);
      const missing = baseKeys.filter((key) => !otherKeys.includes(key));
      const extra = otherKeys.filter((key) => !baseKeys.includes(key));

      if (missing.length || extra.length) {
        problems.push(
          `${file.name}: block mismatch between ${basePath} and ${otherPath} — missing in ${otherPath}: [${missing.join(", ")}]; extra: [${extra.join(", ")}]`,
        );
      }

      // Optional nested fields (focal, secondaryPhoto, …) may legitimately
      // differ, so this is reported without failing the audit.
      const baseTree = collectKeyPaths(base);
      const otherTree = collectKeyPaths(data);
      const onlyBase = [...baseTree].filter((key) => !otherTree.has(key));
      const onlyOther = [...otherTree].filter((key) => !baseTree.has(key));

      if (onlyBase.length || onlyOther.length) {
        warnings.push(
          `${file.name}: nested differences — only in ${basePath}: [${onlyBase.slice(0, 6).join(", ")}]; only in ${otherPath}: [${onlyOther.slice(0, 6).join(", ")}]`,
        );
      }
    });
  }

  // Paired folder collections: the same entry slug must exist in every locale.
  if (collection.folder) {
    const folder = collection.folder.replace(/^\//, "");
    const sets = locales.map((locale) => {
      const dir = path.join(folder, locale);
      const slugs = existsSync(dir)
        ? readdirSync(dir)
            .filter((name) => /\.ya?ml$/.test(name))
            .map((name) => name.replace(/\.ya?ml$/, ""))
            .sort()
        : [];

      return [locale, slugs];
    });

    const [baseLocale, baseSlugs] = sets[0] ?? [];

    for (const [locale, slugs] of sets.slice(1)) {
      const missing = baseSlugs.filter((slug) => !slugs.includes(slug));
      const extra = slugs.filter((slug) => !baseSlugs.includes(slug));

      if (missing.length || extra.length) {
        problems.push(
          `${collection.name}: ${locale} entries differ from ${baseLocale} — missing: [${missing.join(", ")}]; extra: [${extra.join(", ")}]`,
        );
      }
    }
  }
}

// ------------------------------------------------------------------ report
if (warnings.length > 0) {
  console.log(`cms-audit: ${warnings.length} notice(s)`);

  for (const warning of warnings) {
    console.log(`  · ${warning}`);
  }
}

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
