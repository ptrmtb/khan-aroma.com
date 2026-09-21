import type { ImageMetadata } from "astro";

/**
 * Bridges the CMS and Astro's image pipeline.
 *
 * PagesCMS stores plain strings in YAML (e.g. "/media/products/mango-tea.png")
 * while Astro needs an imported asset to optimise and generate srcset values.
 * This module maps every file under src/media/ to its public-style path so
 * content files stay human-readable and CMS-agnostic.
 */
const files = import.meta.glob<{ default: ImageMetadata }>(
  "/src/media/**/*.{png,jpg,jpeg,webp,avif}",
  { eager: true },
);

const byPublicPath = new Map<string, ImageMetadata>();

for (const [filePath, mod] of Object.entries(files)) {
  byPublicPath.set(filePath.replace("/src/media/", "/media/"), mod.default);
}

/** Every asset path the CMS may reference, sorted. */
export function mediaList(): string[] {
  return [...byPublicPath.keys()].sort();
}

/**
 * Resolves a content path to an optimisable asset.
 * Throws on unknown paths so a bad CMS upload fails the build loudly instead
 * of silently shipping a broken image.
 */
export function media(publicPath: string): ImageMetadata {
  const asset = byPublicPath.get(publicPath);

  if (!asset) {
    throw new Error(
      [
        `[media] Gambar tidak ditemukan: "${publicPath}"`,
        'Pastikan path di file konten diawali "/media/" dan asetnya ada di src/media/.',
        "Aset yang tersedia:",
        ...mediaList().map((path) => `  - ${path}`),
      ].join("\n"),
    );
  }

  return asset;
}

/** Non-throwing variant, for optional imagery. */
export function optionalMedia(
  publicPath?: string | null,
): ImageMetadata | undefined {
  return publicPath ? byPublicPath.get(publicPath) : undefined;
}
