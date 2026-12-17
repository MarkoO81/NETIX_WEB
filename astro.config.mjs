// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.netix.si',
  trailingSlash: 'always',
  build: {
    // Keep every stylesheet and script in its own file, so the
    // Content-Security-Policy in public/_headers can forbid inline code.
    inlineStylesheets: 'never',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en-SI', sl: 'sl-SI' },
      },
      filter: (page) => !/\/(contact\/thanks|sl\/kontakt\/hvala)\/$/.test(page),
    }),
  ],
});
