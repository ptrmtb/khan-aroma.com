// One-off: count inbound internal links per route to find orphans.
import fs from "node:fs";
import path from "node:path";

const root = "dist";
const pages = [];

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(full);
        } else if (entry.name === "index.html") {
            const rel = path.relative(root, path.dirname(full));
            pages.push({ url: "/" + (rel ? rel + "/" : ""), file: full });
        }
    }
}

walk(root);

const inbound = new Map();

for (const page of pages) {
    const html = fs.readFileSync(page.file, "utf8");
    for (const match of html.matchAll(/href="([^"#?]*)/g)) {
        const href = match[1];
        if (!href.startsWith("/")) continue;
        const normalized = href.endsWith("/") ? href : href + "/";
        if (!inbound.has(normalized)) inbound.set(normalized, new Set());
        inbound.get(normalized).add(page.url);
    }
}

let orphans = 0;

for (const page of pages) {
    const sources = inbound.get(page.url);
    if (!sources || sources.size === 0) {
        orphans += 1;
        console.log("ORPHAN  " + page.url);
    }
}

console.log("routes: " + pages.length + ", orphans: " + orphans);
