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
 * Route slugs that are spelled differently in the other locale.
 *
 * Home, Maklon and T'RASA use the same word in both languages, but the
 * catalogue does not: the Indonesian list is `/produk/` and the English one is
 * `/en/products/`. Without this map the English alternate of `/produk/` would
 * be `/en/produk/`, which does not exist — so both the hreflang tags and the
 * header's language switch would point at a 404.
 *
 * Add an entry here whenever a new route's slug differs per locale.
 */
const SEGMENTS: Record<Locale, Record<string, string>> = {
  id: {
    products: "produk",
    about: "tentang",
    contact: "kontak",
    clients: "klien",
    privacy: "kebijakan-privasi",
  },
  en: {
    produk: "products",
    tentang: "about",
    kontak: "contact",
    klien: "clients",
    "kebijakan-privasi": "privacy",
  },
};

/** Rewrites the first path segment into the target locale's spelling. */
function localizeSegments(pathname: string, locale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return "/";
  }

  const [first, ...rest] = segments;
  const translated = SEGMENTS[locale][first] ?? first;

  return `/${[translated, ...rest].join("/")}/`;
}

/** The same page, in the given locale. */
function localeAlternate(locale: Locale, pathname: string): string {
  const withoutLocale = pathname.replace(/^\/en(?=\/|$)/, "") || "/";

  return localePath(locale, localizeSegments(withoutLocale, locale));
}

/** Keeps the visitor on the same page when they switch language. */
export function switchLocalePath(
  locale: Locale,
  pathname: string,
  search = "",
): string {
  return `${localeAlternate(locale, pathname)}${search}`;
}

/** hreflang alternates for the current path. */
export function alternates(pathname: string) {
  return {
    id: localeAlternate(defaultLocale, pathname),
    en: localeAlternate("en", pathname),
  };
}
