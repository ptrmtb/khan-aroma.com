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
