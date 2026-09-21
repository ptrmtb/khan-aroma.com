/**
 * Hero presentation variants.
 *
 * Each variant is a real prerendered route under /preview/hero/<slug>/ rather
 * than a query parameter: a statically generated page cannot vary by query
 * string, so query params would silently render the default in production.
 */

export type Mechanism = "chips" | "deck";
export type DesktopLayout = "split" | "centered" | "three";

export interface HeroVariant {
  slug: string;
  label: string;
  note: string;
  mechanism: Mechanism;
  desktop: DesktopLayout;
}

export const HERO_VARIANTS: HeroVariant[] = [
  {
    slug: "chips-split",
    label: "A · Chip swap + split layout",
    note: "Audience chips switch the panel instantly with zero JS. Candidate for production.",
    mechanism: "chips",
    desktop: "split",
  },
  {
    slug: "deck-split",
    label: "B · Swipe deck + split layout",
    note: "Three panels side by side in a native snap rail. Richer, but panels 2–3 need discovery.",
    mechanism: "deck",
    desktop: "split",
  },
  {
    slug: "chips-centered",
    label: "C · Centered over imagery",
    note: "Editorial composition over the T’RASA backdrop. Desktop-only difference.",
    mechanism: "chips",
    desktop: "centered",
  },
  {
    slug: "chips-three",
    label: "D · Three panels at once",
    note: "All three doors visible together from 1280px up.",
    mechanism: "chips",
    desktop: "three",
  },
];

export function findHeroVariant(
  slug: string | undefined,
): HeroVariant | undefined {
  return HERO_VARIANTS.find((variant) => variant.slug === slug);
}
