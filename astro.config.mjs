// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { DEFAULT_LOCALE, localeCodes, sitemapLocales } from './src/i18n/locales.mjs';

export default defineConfig({
  site: 'https://montclairsystemsgroup.com',
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...localeCodes],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/imprint/'),
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: sitemapLocales,
      },
    }),
  ],
});
