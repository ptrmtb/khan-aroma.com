/**
 * i18n in one file: locale metadata, locale-aware URLs, localized dates and the
 * `UI_COPY` dictionary with every visitor-facing UI string.
 *
 * Routing itself is Astro's own file-based i18n (`i18n` config plus
 * `src/pages/[locale]/`). Editorial content lives in the CMS; interface copy
 * (buttons, labels, empty states, form text) lives in `UI_COPY` below.
 */

import { getRelativeLocaleUrl, pathHasLocale } from "astro:i18n";

/**
 * Single source of truth for locale metadata.
 * Everything else (routing helpers, `<html lang>`, Open Graph, date formatting)
 * derives from this object, so adding a language is a one-line change here.
 */
export const LOCALE_CONFIG = {
  id: {
    label: "Bahasa Indonesia",
    htmlLang: "id-ID",
    ogLocale: "id_ID",
    dateLocale: "id-ID",
  },
  en: {
    label: "English",
    htmlLang: "en-US",
    ogLocale: "en_US",
    dateLocale: "en-GB",
  },
} as const;

export type Locale = keyof typeof LOCALE_CONFIG;

export const locales = Object.keys(LOCALE_CONFIG) as Locale[];

export const defaultLocale: Locale = "id";

/** Human-readable language names, used by the language switcher. */
export const languages = Object.fromEntries(
  locales.map((locale) => [locale, LOCALE_CONFIG[locale].label]),
) as Record<Locale, string>;

/** BCP 47 tags for `<html lang>` and `hreflang`. */
export const htmlLang = Object.fromEntries(
  locales.map((locale) => [locale, LOCALE_CONFIG[locale].htmlLang]),
) as Record<Locale, string>;

/** Open Graph locale identifiers (`og:locale`). */
export const ogLocale = Object.fromEntries(
  locales.map((locale) => [locale, LOCALE_CONFIG[locale].ogLocale]),
) as Record<Locale, string>;

/**
 * Builds a locale-prefixed URL. Thin wrapper over Astro's own helper, adding the
 * trailing slash this project renders with (`trailingSlash: 'always'`).
 */
export function localeHref(locale: Locale, path = "/"): string {
  const url = getRelativeLocaleUrl(locale, path);

  return url.endsWith("/") ? url : `${url}/`;
}

/** Same page in another locale: `/id/products/x/` → `/en/products/x/`. */
export function switchHref(pathname: string, target: Locale): string {
  if (!pathHasLocale(pathname)) return localeHref(target);

  const rest = pathname.replace(/^\/[^/]+/, "") || "/";

  return localeHref(target, rest);
}

/** Locale-aware, human-readable date (`12 Maret 2026` / `12 March 2026`). */
export function formatDate(
  date: Date | string | undefined,
  locale: Locale,
): string {
  if (!date) return "";

  const value = typeof date === "string" ? new Date(date) : date;

  if (Number.isNaN(value.getTime())) return "";

  return new Intl.DateTimeFormat(LOCALE_CONFIG[locale].dateLocale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

/**
 * Interface copy. The default locale doubles as the shape every other locale has
 * to match, so a forgotten translation fails the type check instead of shipping.
 */
const copyId = {
  cta: {
    contact: "Hubungi Kami",
    whatsapp: "Chat WhatsApp",
    viewAll: "Lihat Semua",
    readMore: "Baca Selengkapnya",
    viewDetails: "Lihat Detail",
    requestSample: "Minta Sampel",
    viewCatalog: "Lihat Katalog",
    learnMore: "Pelajari Lebih Lanjut",
    menuDevelopment: "Pelajari Pengembangan Menu",
  },
  footer: {
    legal: "Lainnya",
    contactHeading: "Hubungi Kami",
    credits: "Kredit Foto",
    explore: "Jelajahi",
    location: "Lokasi",
    openMaps: "Buka Maps",
  },
  listings: {
    products: {
      title: "Produk Kami",
      description:
        "KHAN menghadirkan rangkaian produk Food & Beverage melalui KHAN Beverage dan KHAN Food. Mulai dari aneka minuman bubuk, kopi, teh, topping, hingga berbagai bahan baku dan pelengkap untuk kebutuhan bisnis F&B. Dengan pilihan produk yang beragam dan kualitas yang terjaga, kami menyediakan solusi praktis dan fleksibel untuk mendukung kreativitas serta pertumbuhan bisnis Anda",
    },
    recipes: {
      title: "Resep Kami",
      description:
        "Kumpulan resep yang sudah diuji oleh beverage specialist kami, siap masuk ke menu outlet Anda.",
    },
    articles: {
      title: "Artikel Kami",
      description:
        "Tren industri, panduan operasional, dan tips praktis untuk mengembangkan bisnis minuman Anda.",
    },
  },
  form: {
    heading: "Tertarik Bekerja Sama dengan Kami?",
    description:
      "Isi formulir di bawah ini dan tim kami akan menghubungi Anda melalui WhatsApp pada hari kerja.",
    submit: "Kirim via WhatsApp",
    mailto: "Kirim via Email",
    consent:
      "Dengan mengirim formulir ini Anda setuju data Anda digunakan untuk keperluan komunikasi bisnis.",
    labels: {
      name: "Nama",
      company: "Nama Perusahaan",
      phone: "Nomor WhatsApp",
      email: "Email",
      city: "Kota",
      message: "Pesan",
    },
    invalidEmail: "Masukkan alamat email yang valid",
    invalidPhone: "Masukkan nomor telepon yang valid (minimal 8 digit)",
    fallback: "WhatsApp tidak terbuka?",
    copy: "Salin pesan",
  },
  ui: {
    nav: { home: "Beranda", search: "Cari", menu: "Menu" },
    a11y: {
      skip: "Lewati ke konten utama",
      langSwitch: "Ganti bahasa",
      carouselPause: "Jeda slideshow",
      carouselPlay: "Putar slideshow",
      playVideo: "Putar video",
      storyFlip: "Klik untuk melihat sisi lain",
      paginationLabel: "Navigasi halaman",
      breadcrumb: "Navigasi breadcrumb",
    },
    states: {
      departmentEmpty: "Belum ada kategori pada divisi ini.",
      productsEmpty: "Belum ada produk pada kategori ini.",
      recipesEmpty: "Belum ada resep untuk kategori ini.",
      articlesEmpty: "Belum ada artikel untuk kategori ini.",
    },
    search: {
      title: "Pencarian",
      description: "Cari produk, resep, dan artikel di KHAN-Aroma.",
      placeholder: "Cari produk, resep, atau artikel…",
      loading: "Memuat hasil…",
      noResults: "Tidak ada hasil yang cocok. Coba kata kunci lain.",
    },
    pagination: { prev: "Sebelumnya", next: "Berikutnya" },
    labels: {
      departments: "Divisi",
      allDepartments: "Semua Divisi",
      categories: "Kategori",
      allCategories: "Semua",
      products: "produk",
      browseCatalogue: "Jelajahi Katalog",
      featured: "Produk Unggulan",
      productsUsed: "Produk yang Digunakan",
      address: "Alamat",
      contactChannels: "Hubungi tim yang tepat",
      updated: "Diperbarui",
      servingSuggestion: "Saran Penyajian",
      composition: "Komposisi",
      characteristics: "Karakteristik",
      ingredients: "Bahan",
      steps: "Cara Pembuatan",
      exploreMore: "Jelajahi Lainnya",
      comingSoon: "Segera Hadir",
      packageDetailsComingSoon: "Rincian paket segera hadir.",
      discount: "Diskon",
      benefits: "Benefit",
    },
    notFound: {
      title: "Halaman tidak ditemukan",
      description:
        "Halaman yang Anda cari mungkin sudah dipindahkan atau tidak pernah ada.",
      cta: "Kembali ke Beranda",
    },
    credits: {
      title: "Kredit Foto",
      description:
        "Foto placeholder pada situs ini berasal dari Unsplash dan digunakan sesuai lisensi Unsplash.",
    },
  },
};

export const UI_COPY: Record<Locale, typeof copyId> = {
  id: copyId,
  en: {
    cta: {
      contact: "Contact Us",
      whatsapp: "Chat on WhatsApp",
      viewAll: "View All",
      readMore: "Read More",
      viewDetails: "View Details",
      requestSample: "Request a Sample",
      viewCatalog: "View Catalogue",
      learnMore: "Learn More",
      menuDevelopment: "Explore Menu Development",
    },
    footer: {
      legal: "Others",
      contactHeading: "Get in Touch",
      credits: "Photo Credits",
      explore: "Explore",
      location: "Location",
      openMaps: "Open Maps",
    },
    listings: {
      products: {
        title: "KHAN Products",
        description:
          "KHAN offers a range of Food & Beverage products through KHAN Beverage and KHAN Food. Our selection includes everything from powdered drink mixes, coffee, tea, and toppings to various raw materials and essential ingredients for F&B businesses. With a diverse product range and consistently high quality, we provide practical and flexible solutions to support your creativity and business growth.",
      },
      recipes: {
        title: "Our Recipes",
        description:
          "A collection of recipes reviewed by our beverage specialists, ready to join your outlet menu.",
      },
      articles: {
        title: "Our Articles",
        description:
          "Industry trends, operational guides, and practical tips to grow your beverage business.",
      },
    },
    form: {
      heading: "Interested in Working with Us?",
      description:
        "Fill in the form below and our team will reach out through WhatsApp on business days.",
      submit: "Send via WhatsApp",
      mailto: "Send via Email",
      consent:
        "By submitting this form you agree that your data is used for business communication purposes.",
      labels: {
        name: "Name",
        company: "Company Name",
        phone: "WhatsApp Number",
        email: "Email",
        city: "City",
        message: "Message",
      },
      invalidEmail: "Enter a valid email address",
      invalidPhone: "Enter a valid phone number (at least 8 digits)",
      fallback: "WhatsApp didn't open?",
      copy: "Copy message",
    },
    ui: {
      nav: { home: "Home", search: "Search", menu: "Menu" },
      a11y: {
        skip: "Skip to main content",
        langSwitch: "Switch language",
        carouselPause: "Pause slideshow",
        carouselPlay: "Play slideshow",
        playVideo: "Play video",
        storyFlip: "Click to view the other side",
        paginationLabel: "Pagination",
        breadcrumb: "Breadcrumb",
      },
      states: {
        departmentEmpty: "No categories in this department yet.",
        productsEmpty: "No products in this category yet.",
        recipesEmpty: "No recipes in this category yet.",
        articlesEmpty: "No articles in this category yet.",
      },
      search: {
        title: "Search",
        description: "Search products, recipes, and articles on KHAN-Aroma.",
        placeholder: "Search products, recipes, or articles…",
        loading: "Loading results…",
        noResults: "No matching results. Try another keyword.",
      },
      pagination: { prev: "Previous", next: "Next" },
      labels: {
        departments: "Departments",
        allDepartments: "All Departments",
        categories: "Categories",
        allCategories: "All",
        products: "products",
        browseCatalogue: "Browse Catalogue",
        featured: "Featured Products",
        productsUsed: "Products Used",
        address: "Address",
        contactChannels: "Reach the right team",
        updated: "Updated",
        servingSuggestion: "Serving Suggestion",
        composition: "Composition",
        characteristics: "Characteristics",
        ingredients: "Ingredients",
        steps: "Method",
        exploreMore: "Explore More",
        comingSoon: "Coming Soon",
        packageDetailsComingSoon: "Package details coming soon.",
        discount: "Discount",
        benefits: "Benefits",
      },
      notFound: {
        title: "Page not found",
        description:
          "The page you are looking for may have been moved or never existed.",
        cta: "Back to Home",
      },
      credits: {
        title: "Photo Credits",
        description:
          "Placeholder photos on this site are sourced from Unsplash and used under the Unsplash License.",
      },
    },
  },
};
