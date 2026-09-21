export const defaultLocale = "id" as const;

export type Locale = "id" | "en";

export const LOCALES: Locale[] = ["id", "en"];

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "id" || value === "en";
}

/** Prefixes a root-relative path for the given locale (ID has no prefix). */
export function localePath(locale: Locale, path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;

  if (locale === defaultLocale) {
    return normalized;
  }

  return normalized === "/" ? "/en/" : `/en${normalized}`;
}

/**
 * Keeps the visitor on the same page and variant when they switch language,
 * e.g. /preview/hero?m=deck → /en/preview/hero?m=deck
 */
export function switchLocalePath(
  locale: Locale,
  pathname: string,
  search = "",
): string {
  const withoutLocale = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  const withSlash = withoutLocale.endsWith("/")
    ? withoutLocale
    : `${withoutLocale}/`;

  return `${localePath(locale, withSlash)}${search}`;
}

/** hreflang alternates for the current path. */
export function alternates(pathname: string) {
  const withoutLocale = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  const withSlash = withoutLocale.endsWith("/")
    ? withoutLocale
    : `${withoutLocale}/`;

  return {
    id: localePath("id", withSlash),
    en: localePath("en", withSlash),
  };
}
