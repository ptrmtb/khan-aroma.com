// src\lib\content.ts
import { UI_COPY, type Locale } from "@/i18n";
import { getCollection, type CollectionEntry } from "astro:content";

export type Category = CollectionEntry<"categories">;
export type Client = CollectionEntry<"clients">;
export type Product = CollectionEntry<"products">;
export type Recipe = CollectionEntry<"recipes">;
export type Article = CollectionEntry<"articles">;
export type LegalPage = CollectionEntry<"pages">;
export type SiteSettings = CollectionEntry<"siteSettings">;
export type HomePage = CollectionEntry<"homePage">;
export type AboutPage = CollectionEntry<"aboutPage">;
export type DistributorPage = CollectionEntry<"distributorPage">;
export type MenuDevelopmentPage = CollectionEntry<"menuDevelopmentPage">;
export type ContactPage = CollectionEntry<"contactPage">;

const byOrder = (
  a: { data: { order: number } },
  b: { data: { order: number } },
) => a.data.order - b.data.order;

const byNewest = (a: Article, b: Article) =>
  b.data.pubDate.getTime() - a.data.pubDate.getTime();

function requireSingleton<T>(entries: T[], name: string, locale: Locale): T {
  const entry = entries[0];

  if (!entry) {
    throw new Error(
      `Missing "${name}" singleton for locale "${locale}". ` +
        `Add src/content/settings/${name === "siteSettings" ? "site" : name}.${locale}.json`,
    );
  }

  return entry;
}

/* ------------------------------- singletons ------------------------------- */

export async function getSiteSettings(locale: Locale) {
  const entries = await getCollection(
    "siteSettings",
    ({ data }) => data.locale === locale,
  );

  return requireSingleton(entries, "siteSettings", locale);
}

export async function getHomePage(locale: Locale) {
  const entries = await getCollection(
    "homePage",
    ({ data }) => data.locale === locale,
  );

  return requireSingleton(entries, "homePage", locale);
}

export async function getAboutPage(locale: Locale) {
  const entries = await getCollection(
    "aboutPage",
    ({ data }) => data.locale === locale,
  );

  return requireSingleton(entries, "aboutPage", locale);
}

export async function getDistributorPage(locale: Locale) {
  const entries = await getCollection(
    "distributorPage",
    ({ data }) => data.locale === locale,
  );

  return requireSingleton(entries, "distributorPage", locale);
}

export async function getMenuDevelopmentPage(locale: Locale) {
  const entries = await getCollection(
    "menuDevelopmentPage",
    ({ data }) => data.locale === locale,
  );

  return requireSingleton(entries, "menuDevelopmentPage", locale);
}

export async function getContactPage(locale: Locale) {
  const entries = await getCollection(
    "contactPage",
    ({ data }) => data.locale === locale,
  );

  return requireSingleton(entries, "contactPage", locale);
}

/* --------------------------------- content -------------------------------- */

export async function getClients(locale: Locale) {
  const entries = await getCollection(
    "clients",
    ({ data }) => data.locale === locale,
  );

  return entries.sort(byOrder);
}

export async function getCategories(locale: Locale) {
  const entries = await getCollection(
    "categories",
    ({ data }) => data.locale === locale && !data.hidden,
  );

  return entries.sort(byOrder);
}

export async function getProducts(locale: Locale) {
  const [entries, categories] = await Promise.all([
    getCollection(
      "products",
      ({ data }) => data.locale === locale && !data.hidden,
    ),
    getCollection("categories", ({ data }) => data.locale === locale),
  ]);

  const hiddenCategories = new Set(
    categories
      .filter((category) => category.data.hidden)
      .map((category) => category.data.slug),
  );

  return entries
    .filter((entry) => !hiddenCategories.has(entry.data.category))
    .sort(byOrder);
}

export async function getRecipes(locale: Locale) {
  const entries = await getCollection(
    "recipes",
    ({ data }) => data.locale === locale,
  );

  return entries.sort(byOrder);
}

export async function getFeaturedRecipes(locale: Locale, limit = 3) {
  const entries = await getRecipes(locale);
  const featured = entries.filter((entry) => entry.data.featured);

  return (featured.length >= limit ? featured : entries).slice(0, limit);
}

export async function getArticles(locale: Locale) {
  const entries = await getCollection(
    "articles",
    ({ data }) => data.locale === locale,
  );

  return entries.sort(byNewest);
}

export async function getLegalPage(locale: Locale, slug: string) {
  const entries = await getCollection(
    "pages",
    ({ data }) => data.locale === locale && data.slug === slug,
  );

  return entries[0];
}

export async function getLegalPages(locale: Locale) {
  const entries = await getCollection(
    "pages",
    ({ data }) => data.locale === locale,
  );

  return entries.sort((a, b) => a.data.slug.localeCompare(b.data.slug));
}

/* --------------------------------- helpers -------------------------------- */

/** Keeps only digits so `wa.me` links always work, however the CMS formats the number. */
export function normalisePhone(value: string): string {
  return value.replace(/[^\d]/g, "").replace(/^0/, "62");
}

export function whatsappLink(value: string, message?: string): string {
  const base = `https://wa.me/${normalisePhone(value)}`;

  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function telLink(value: string): string {
  return `tel:+${normalisePhone(value)}`;
}

/** Platforms with a brand icon in `Icon.astro`; anything else falls back to a globe. */
export function socialIcon(platform: string): string {
  return ["instagram", "tiktok", "facebook", "youtube", "linkedin"].includes(
    platform,
  )
    ? platform
    : "globe";
}

/* -------------------------------------------------------------------------- */
/* Copy                                                                      */
/* Interface copy is code (`UI_COPY` in `src/i18n.ts`); the CMS owns content. */
/* -------------------------------------------------------------------------- */

export type NavCopy = { label: string; href: string }[];
export type SiteCopy = {
  brand: string;
  nav: NavCopy;
} & (typeof UI_COPY)[Locale];

export async function getSiteCopy(locale: Locale): Promise<SiteCopy> {
  const { data } = await getSiteSettings(locale);

  return { brand: data.brandName, nav: data.nav, ...UI_COPY[locale] };
}

/** Looks up a nav label by its href (used by the footer link lists). */
export function navLabel(nav: NavCopy, href: string, fallback = ""): string {
  return nav.find((item) => item.href === href)?.label ?? fallback;
}


/* ------------------------------- catalogue ------------------------------- */

export type Department = CollectionEntry<'departments'>;
export type CatalogueCategory = Category & { products: Product[] };
export type CatalogueDepartment = Department & { categories: CatalogueCategory[] };
export type CatalogueNavDepartment = Department & { categories: Category[] };

export async function getDepartments(locale: Locale) {
  const entries = await getCollection(
    'departments',
    ({ data }) => data.locale === locale,
  );

  return entries.sort(byOrder);
}

export async function getCatalogue(locale: Locale): Promise<CatalogueDepartment[]> {
  const [departments, categories, products] = await Promise.all([
    getDepartments(locale),
    getCategories(locale),
    getProducts(locale),
  ]);

  const departmentSlugs = new Set(departments.map((entry) => entry.data.slug));
  const categorySlugs = new Set(categories.map((entry) => entry.data.slug));

  for (const category of categories) {
    if (!departmentSlugs.has(category.data.department)) {
      throw new Error(
        'Category ' + category.data.slug + ' references missing department ' + category.data.department + '.',
      );
    }
  }

  for (const product of products) {
    if (!categorySlugs.has(product.data.category)) {
      throw new Error(
        'Product ' + product.data.slug + ' references missing category ' + product.data.category + '.',
      );
    }
  }

  return departments.map((department) => ({
    ...department,
    categories: categories
      .filter((category) => category.data.department === department.data.slug)
      .map((category) => ({
        ...category,
        products: products.filter(
          (product) => product.data.category === category.data.slug,
        ),
      })),
  }));
}

export async function getCatalogueNav(locale: Locale): Promise<CatalogueNavDepartment[]> {
  const [departments, categories] = await Promise.all([
    getDepartments(locale),
    getCategories(locale),
  ]);

  return departments.map((department) => ({
    ...department,
    categories: categories.filter(
      (category) => category.data.department === department.data.slug,
    ),
  }));
}

export async function getFeaturedProducts(locale: Locale, limit = 4) {
  const entries = await getProducts(locale);
  const available = entries.filter((entry) => !entry.data.upcoming);
  const featured = available.filter((entry) => entry.data.featured);

  return (featured.length >= limit ? featured : available).slice(0, limit);
}

export function locateProduct(catalogue: CatalogueDepartment[], slug: string) {
  for (const department of catalogue) {
    for (const category of department.categories) {
      const product = category.products.find(
        (entry) => entry.data.slug === slug && !entry.data.upcoming,
      );

      if (product) return { department, category, product };
    }
  }

  return undefined;
}

export const departmentPath = (department: string) => '/products/' + department + '/';
export const categoryPath = (department: string, category: string) =>
  '/products/' + department + '/' + category + '/';
export const productPath = (department: string, category: string, product: string) =>
  '/products/' + department + '/' + category + '/' + product + '/';
