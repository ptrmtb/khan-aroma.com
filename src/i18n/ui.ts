import type { Locale } from "../lib/i18n";

/** Non-editorial interface strings. Anything a marketer may rewrite lives in the CMS. */
export const ui = {
  id: {
    skipToContent: "Lewati ke konten utama",
    mainNav: "Navigasi utama",
    langSwitchLabel: "Ganti bahasa",
    langSwitchTo: "English",
    /** How this locale names itself — an endonym, so it is never translated. */
    langName: "Indonesia",
    whatsappCta: "Chat WhatsApp",
    whatsappShort: "WhatsApp",
    footerContact: "Kontak",
    footerFollow: "Ikuti kami",
    footerLegal: "Hak cipta dilindungi.",
    previewBadge: "Pratinjau — tidak untuk publik",
    placeholderNote: "Segera tersedia",
    marketRegion: "Sorotan per segmen",
    marketRole: "korsel",
    marketSelect: "Pilih segmen pasar",
    marketPhotos: "Foto",
    marketPause: "Jeda putaran otomatis",
    marketPlay: "Lanjutkan putaran otomatis",
    stagePause: "Jeda putaran otomatis rak produk",
    stagePlay: "Lanjutkan putaran otomatis rak produk",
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
    /** How this locale names itself — an endonym, so it is never translated. */
    langName: "English",
    whatsappCta: "Chat on WhatsApp",
    whatsappShort: "WhatsApp",
    footerContact: "Contact",
    footerFollow: "Follow us",
    footerLegal: "All rights reserved.",
    previewBadge: "Preview — not public",
    placeholderNote: "Coming soon",
    marketRegion: "Highlights by audience",
    marketRole: "carousel",
    marketSelect: "Choose an audience",
    marketPhotos: "Photos",
    marketPause: "Pause the automatic rotation",
    marketPlay: "Resume the automatic rotation",
    stagePause: "Pause the shelf’s automatic rotation",
    stagePlay: "Resume the shelf’s automatic rotation",
    notFoundTitle: "Page not found",
    notFoundBody:
      "The page you are looking for is not available. Start from the home page.",
    notFoundCta: "Back to home",
  },
} satisfies Record<Locale, Record<string, string>>;

export type UiStrings = (typeof ui)[Locale];
