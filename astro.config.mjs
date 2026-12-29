// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://montclairsystemsgroup.com',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/imprint/') })],
});
