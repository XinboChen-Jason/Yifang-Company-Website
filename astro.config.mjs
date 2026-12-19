import { defineConfig } from 'astro/config';
import { site, base, indexable } from './publication.mjs';
import { splitFonts } from './build/split-fonts.mjs';

export default defineConfig({
  site,
  base,
  output: 'static',
  // Deliver layout rules with the document, even when a second request fails.
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'always',
  // The Pages workflow only uploads dist. Keep formal builds separate.
  outDir: indexable ? './artifacts/production' : './dist',
  integrations: [splitFonts(), ...(indexable ? [{
    name: 'production-sitemap',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        injectRoute({
          pattern: '/sitemap.xml',
          entrypoint: new URL('./src/endpoints/sitemap.ts', import.meta.url),
          prerender: true,
        });
      },
      'astro:config:done': ({ config }) => {
        if (new URL(config.site).origin !== site || config.base !== '/') {
          throw new Error('Production must use the configured origin and root path');
        }
      },
    },
  }] : [])],
});
