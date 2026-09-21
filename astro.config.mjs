// @ts-check
import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://khan-aroma.com",

  // Legacy WordPress URLs all end in a slash, and Cloudflare Workers static
  // assets resolve /foo/ to /foo/index.html by default.
  trailingSlash: "always",

  build: {
    // Real 301s come from public/_redirects, not from meta-refresh HTML pages.
    redirects: false,
  },

  i18n: {
    locales: ["id", "en"],
    defaultLocale: "id",
    routing: {
      // Indonesian stays at the root; English lives under /en/.
      prefixDefaultLocale: false,
    },
  },

  image: {
    // Emit srcset/width/height. Responsive *styles* stay off so Tailwind
    // controls sizing instead of Astro's global rules.
    layout: "constrained",
  },

  integrations: [
    sitemap({
      // The hero comparison harness must never be indexed.
      filter: (page) => !page.includes("/preview/"),
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
