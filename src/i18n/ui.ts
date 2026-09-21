import type { Locale } from "../lib/i18n";

/** Non-editorial interface strings. Anything a marketer may rewrite lives in the CMS. */
export const ui = {
  id: {
    skipToContent: "Lewati ke konten utama",
    mainNav: "Navigasi utama",
    langSwitchLabel: "Ganti bahasa",
    langSwitchTo: "English",
    whatsappCta: "Chat WhatsApp",
    whatsappShort: "WhatsApp",
    railHint: "Geser untuk melihat semua rasa",
    footerContact: "Kontak",
    footerFollow: "Ikuti kami",
    footerLegal: "Hak cipta dilindungi.",
    previewBadge: "Pratinjau — tidak untuk publik",
    placeholderNote: "Segera tersedia",
    notFoundTitle: "Halaman tidak ditemukan",
    notFoundBody:
      "Halaman yang Anda cari tidak tersedia. Silakan mulai dari beranda.",
    notFoundCta: "Kembali ke beranda",
  },
  en: {
    skipToContent: "Skip to main content",
    mainNav: "Main navigation",
    langSwitchLabel: "Switch language",
    langSwitchTo: "Bahasa Indonesia",
    whatsappCta: "Chat on WhatsApp",
    whatsappShort: "WhatsApp",
    railHint: "Swipe to see every flavour",
    footerContact: "Contact",
    footerFollow: "Follow us",
    footerLegal: "All rights reserved.",
    previewBadge: "Preview — not public",
    placeholderNote: "Coming soon",
    notFoundTitle: "Page not found",
    notFoundBody:
      "The page you are looking for is not available. Start from the home page.",
    notFoundCta: "Back to home",
  },
} satisfies Record<Locale, Record<string, string>>;

export type UiStrings = (typeof ui)[Locale];
