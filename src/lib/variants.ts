/**
 * Hero presentation variants.
 *
 * Each variant is a real prerendered route under /preview/hero/<slug>/ rather
 * than a query parameter: a statically generated page cannot vary by query
 * string, so query params would silently render the default in production.
 */

export type StageVariant = "spotlight" | "shelf" | "drift";

export interface HeroVariant {
  slug: string;
  label: string;
  note: string;
  stage: StageVariant;
}

export const HERO_VARIANTS: HeroVariant[] = [
  {
    slug: "spotlight",
    label: "A · Spotlight",
    note: "One pack on stage, neighbours peeking, auto-advancing. Candidate for production.",
    stage: "spotlight",
  },
  {
    slug: "shelf",
    label: "B · Lineup shelf",
    note: "All six packs on one shelf at once, the active one stepping forward. No auto-advance.",
    stage: "shelf",
  },
  {
    slug: "drift",
    label: "C · Wide drift",
    note: "Fewer, larger packs with more air between them, so the flavour typing carries the row.",
    stage: "drift",
  },
];

export function findHeroVariant(
  slug: string | undefined,
): HeroVariant | undefined {
  return HERO_VARIANTS.find((variant) => variant.slug === slug);
}

/** How the market router in the hero treats its photography. */
export type MarketLayout = "bleed" | "split" | "band";

export interface MarketVariant {
  slug: string;
  label: string;
  note: string;
  layout: MarketLayout;
}

/**
 * The full-bleed photo wants a wide, high-resolution original. Most of what we
 * own today is portrait phone photography, which is why the split treatment is
 * the default: it is the only one that flatters a portrait shot.
 */
export const MARKET_VARIANTS: MarketVariant[] = [
  {
    slug: "bleed",
    label: "A · Full bleed",
    note: "Photo fills the band with the copy over it. The boldest, and the hardest on the photography.",
    layout: "bleed",
  },
  {
    slug: "split",
    label: "B · Split",
    note: "Copy beside the photo. Safest for the portrait shots we already own, weakest at full-bleed impact.",
    layout: "split",
  },
  {
    slug: "band",
    label: "C · Photo band",
    note: "A wide photo strip with the copy underneath. Calmest when the body copy is long.",
    layout: "band",
  },
];

export function findMarketVariant(
  slug: string | undefined,
): MarketVariant | undefined {
  return MARKET_VARIANTS.find((variant) => variant.slug === slug);
}
