#!/usr/bin/env node
/**
 * Check `.pages.yml` against the content it claims to describe.
 *
 * The CMS config is a second copy of the content model, so it drifts behind
 * `src/content/schemas.ts`. The failure is quiet and one-directional: PagesCMS
 * only writes the fields it knows about, so a key that exists in a YAML file
 * but is missing from the config disappears the first time an editor saves
 * that file — and the site still builds, because the schema usually has a
 * default.
 *
 * So the thing worth checking is not "does the config parse" but "does it
 * know every key that is actually in the content". That is what this reports.
 *
 *   node scripts/pages-audit.mjs
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parse } from "yaml";

const CONFIG = ".pages.yml";

const config = parse(readFileSync(CONFIG, "utf8"));
const components = config.components ?? {};

/** Components referenced by a field but never defined — a typo, usually. */
const unresolved = new Set();
/** Content keys the config does not declare, so an editor cannot see them. */
const undeclared = new Set();
/** Entries pointing at a file or folder that is not there. */
const missingPaths = [];

/**
 * The fields a field describes, following a `component` reference. Returns
 * null for scalars and string lists, which have no structure to descend into.
 */
function fieldsOf(field) {
    if (field.component) {
        const component = components[field.component];
        if (!component) {
            unresolved.add(field.component);
            return null;
        }
        return component.fields ?? null;
    }
    return field.fields ?? null;
}

/**
 * Compare one object against the fields declared for it, then recurse. The
 * recursion matters: a gap buried in `hero.markets[].photos` is exactly as
 * lossy as one at the top level, and much easier to miss by eye.
 */
function walk(node, fields, path) {
    if (!node || typeof node !== "object" || !fields) return;

    const declared = new Set(fields.map((field) => field.name));
    for (const key of Object.keys(node)) {
        if (!declared.has(key)) undeclared.add(path ? `${path}.${key}` : key);
    }

    for (const field of fields) {
        const child = node[field.name];
        if (child === undefined || child === null) continue;

        const childFields = fieldsOf(field);
        if (!childFields) continue;

        const childPath = path ? `${path}.${field.name}` : field.name;
        if (field.list || Array.isArray(child)) {
            const first = Array.isArray(child) ? child[0] : child;
            walk(first, childFields, `${childPath}[]`);
        } else {
            walk(child, childFields, childPath);
        }
    }
}

for (const entry of config.content ?? []) {
    if (entry.type !== "file" && entry.type !== "collection") continue;

    if (!existsSync(entry.path)) {
        missingPaths.push(entry.path);
        continue;
    }

    /**
     * A collection shares one field set across many files, so check them all
     * and report against the collection name rather than each filename —
     * otherwise a single gap produces sixteen identical lines.
     */
    const sources =
        entry.type === "file"
            ? [entry.path]
            : readdirSync(entry.path)
                  .filter((name) => /\.ya?ml$/.test(name))
                  .map((name) => `${entry.path}/${name}`);

    for (const source of sources) {
        const path = entry.type === "file" ? "" : entry.name;
        walk(parse(readFileSync(source, "utf8")), entry.fields, path);
    }
}

const sections = [
    ["Missing paths", missingPaths],
    ["Unknown components", [...unresolved]],
    [
        "Content keys the CMS does not know (lost when an editor saves)",
        [...undeclared],
    ],
];

let failed = false;
for (const [title, items] of sections) {
    if (items.length === 0) continue;
    failed = true;
    console.log(`\n${title}: ${items.length}`);
    for (const item of items) console.log(`  ${item}`);
}

if (failed) {
    console.log("");
    process.exit(1);
}

console.log(
    `.pages.yml covers every content key (${config.content.length} entries, ` +
        `${Object.keys(components).length} components).`
);
