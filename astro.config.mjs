// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const site =
  process.env.SITE_URL || loadEnv('', process.cwd(), '').SITE_URL || 'https://khan-aroma.example.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  redirects: {
    '/': { status: 302, destination: '/id/' },
  },
  i18n: {
    defaultLocale: 'id',
    locales: ['id', 'en'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'id',
        locales: {
          id: 'id-ID',
          en: 'en-US',
        },
      },
      filter: (page) =>
        new URL(page).pathname !== '/' &&
        !page.includes('/admin') &&
        !page.includes('/search/') &&
        !page.includes('/credits/') &&
        !page.endsWith('/404/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
