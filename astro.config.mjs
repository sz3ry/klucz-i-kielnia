// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { injectSiteUrl, resolveSiteUrl } from './src/lib/cms-base-url.ts';

const site = resolveSiteUrl(process.env);

// Podmienia __SITE_URL__ w admin/config.yml w faktycznym katalogu wyjściowym (dist/ lub --outDir).
const cmsSiteUrl = () => ({
  name: 'cms-site-url',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const file = fileURLToPath(new URL('admin/config.yml', dir));
      await writeFile(file, injectSiteUrl(await readFile(file, 'utf8'), site));
    },
  },
});

// Cloudflare czyta _headers z katalogu assets. Bez reguły dla /_astro/* Workers serwuje pliki
// z `max-age=0, must-revalidate`, więc przy każdym przejściu między stronami przeglądarka
// rewaliduje fonty, na chwilę pokazuje czcionkę zastępczą i menu przeskakuje. Nazwy plików
// w /_astro/ mają hash treści, więc można je cache'ować na stałe.
// Gdy indeksowanie jest wyłączone, każda odpowiedź dostaje też X-Robots-Tag.
// import.meta.env nie istnieje w tym pliku, stąd process.env (to samo źródło co PUBLIC_ALLOW_INDEXING w src/lib/indexing.ts).
const assetHeaders = () => ({
  name: 'asset-headers',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      let headers = '/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n';
      if (process.env.PUBLIC_ALLOW_INDEXING !== 'true') headers += '/*\n  X-Robots-Tag: noindex, nofollow\n';
      await writeFile(fileURLToPath(new URL('_headers', dir)), headers);
    },
  },
});

const latin =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const latinExt =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

// Self-hosted from @fontsource packages (no network at build), latin + latin-ext for Polish.
const krona = './node_modules/@fontsource/krona-one/files/krona-one';
const archivo = './node_modules/@fontsource-variable/archivo/files/archivo';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    // Form result pages are not landing pages: keep them out of the sitemap.
    sitemap({ filter: (page) => !/\/kontakt\/(dziekujemy|blad)\/$/.test(page) }),
    cmsSiteUrl(),
    assetHeaders(),
  ],
  fonts: [
    {
      name: 'Krona One',
      cssVariable: '--font-display',
      provider: fontProviders.local(),
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: [`${krona}-latin-400-normal.woff2`], unicodeRange: [latin] },
          { weight: 400, style: 'normal', src: [`${krona}-latin-ext-400-normal.woff2`], unicodeRange: [latinExt] },
        ],
      },
    },
    {
      name: 'Archivo',
      cssVariable: '--font-body',
      provider: fontProviders.local(),
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { weight: '100 900', style: 'normal', src: [`${archivo}-latin-wght-normal.woff2`], unicodeRange: [latin] },
          { weight: '100 900', style: 'normal', src: [`${archivo}-latin-ext-wght-normal.woff2`], unicodeRange: [latinExt] },
        ],
      },
    },
  ],
});
