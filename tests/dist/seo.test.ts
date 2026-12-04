import { describe, expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (dist: string, route: string) =>
  readFileSync(join(dist, route, route.endsWith('.html') ? '' : 'index.html'), 'utf8');

const ldBlocks = (html: string): any[] =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

const slugs = (dir: string, nested: boolean) =>
  readdirSync(`src/content/${dir}`)
    .filter((f) => (nested ? existsSync(`src/content/${dir}/${f}/index.md`) : f.endsWith('.md')))
    .map((f) => f.replace(/\.md$/, ''));

const sitemapXml = (dist: string) =>
  readdirSync(dist)
    .filter((f) => /^sitemap-\d+\.xml$/.test(f))
    .map((f) => readFileSync(join(dist, f), 'utf8'))
    .join('');

describe('structured data', () => {
  test('home has LocalBusiness JSON-LD that parses as JSON', () => {
    const lb = ldBlocks(read('dist', '/')).find((b) => b['@type'] === 'HomeAndConstructionBusiness');
    expect(lb).toBeDefined();
    expect(lb['@id']).toMatch(/^https?:\/\/.+#firma$/);
    expect(lb.address.addressCountry).toBe('PL');
    expect(lb.openingHoursSpecification.length).toBeGreaterThan(0);
  });

  test('faq page has FAQPage with as many questions as faq collection', () => {
    const count = readdirSync('src/content/faq').filter((f) => f.endsWith('.yml')).length;
    const faq = ldBlocks(read('dist', '/faq/')).find((b) => b['@type'] === 'FAQPage');
    expect(faq.mainEntity.length).toBe(count);
  });

  test('every service page has Service JSON-LD', () => {
    for (const slug of slugs('uslugi', false)) {
      const types = ldBlocks(read('dist', `/uslugi/${slug}/`)).map((b) => b['@type']);
      expect(types).toContain('Service');
    }
  });

  test('every guide page has Article JSON-LD with an absolute image URL when it has a photo', () => {
    for (const slug of slugs('poradnik', true)) {
      const article = ldBlocks(read('dist', `/poradnik/${slug}/`)).find((b) => b['@type'] === 'Article');
      expect(article).toBeDefined();
      if (article.image) expect(article.image[0]).toMatch(/^https?:\/\//);
    }
  });

  test('no page emits BreadcrumbList more than once', () => {
    for (const route of ['/faq/', '/cennik/', `/uslugi/${slugs('uslugi', false)[0]}/`, `/poradnik/${slugs('poradnik', true)[0]}/`]) {
      const n = ldBlocks(read('dist', route)).filter((b) => b['@type'] === 'BreadcrumbList').length;
      expect({ route, n }).toEqual({ route, n: 1 });
    }
  });

  test('og:image is an absolute URL', () => {
    for (const route of ['/', `/realizacje/${slugs('realizacje', true)[0]}/`]) {
      expect(read('dist', route)).toMatch(/<meta property="og:image" content="https?:\/\/[^"]+"/);
    }
  });
});

describe('sitemap', () => {
  test('sitemap lists every page and excludes /admin/ and form result pages', () => {
    const xml = sitemapXml('dist');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    const expected = [
      '/',
      '/uslugi/',
      '/realizacje/',
      '/opinie/',
      '/cennik/',
      '/faq/',
      '/kontakt/',
      '/poradnik/',
      '/jak-zbudowana-jest-ta-strona/',
      ...slugs('uslugi', false).map((s) => `/uslugi/${s}/`),
      ...slugs('realizacje', true).map((s) => `/realizacje/${s}/`),
      ...slugs('poradnik', true).map((s) => `/poradnik/${s}/`),
    ];
    for (const path of expected) expect(locs).toContain(path);
    expect(locs.length).toBe(expected.length);
    expect(xml).not.toContain('/admin/');
    expect(xml).not.toContain('/kontakt/dziekujemy/');
    expect(xml).not.toContain('/kontakt/blad/');
    expect(xml).not.toContain('/404');
  });
});

describe('indexing control', () => {
  test('X-Robots-Tag header only in non-indexed build', () => {
    expect(readFileSync('dist/_headers', 'utf8')).toContain('/*\n  X-Robots-Tag: noindex, nofollow\n');
    expect(readFileSync('dist-indexed/_headers', 'utf8')).not.toContain('X-Robots-Tag');
  });

  test('fingerprinted /_astro/* assets are cached as immutable in both builds', () => {
    for (const dist of ['dist', 'dist-indexed']) {
      expect(readFileSync(`${dist}/_headers`, 'utf8')).toContain(
        '/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n',
      );
    }
  });

  test('robots.txt disallows everything in non-indexed build and allows in indexed build', () => {
    const closed = readFileSync('dist/robots.txt', 'utf8');
    expect(closed).toMatch(/^User-agent: \*\nDisallow: \/$/m);
    expect(closed).not.toMatch(/^Allow: \//m);
    const open = readFileSync('dist-indexed/robots.txt', 'utf8');
    expect(open).toMatch(/^Allow: \/$/m);
    expect(open).toMatch(/^Disallow: \/admin\/$/m);
    expect(open).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap-index\.xml$/m);
    expect(closed).toMatch(/^Disallow: \/admin\/$/m);
  });

  test('robots meta: noindex everywhere in closed build, only on status pages in indexed build', () => {
    expect(read('dist', '/')).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(read('dist-indexed', '/')).not.toContain('name="robots"');
    for (const route of ['/kontakt/dziekujemy/', '/kontakt/blad/', '/404.html']) {
      expect(read('dist-indexed', route)).toContain('<meta name="robots" content="noindex, nofollow"');
    }
  });

  test('status pages emit exactly one robots meta', () => {
    expect((read('dist', '/kontakt/blad/').match(/name="robots"/g) ?? []).length).toBe(1);
  });
});

describe('llms.txt', () => {
  for (const dist of ['dist', 'dist-indexed']) {
    test(`${dist}/llms.txt is generated with absolute links, services and disclaimer`, () => {
      const txt = readFileSync(join(dist, 'llms.txt'), 'utf8');
      expect(txt).toMatch(/^# Klucz i Kielnia/);
      expect(txt).toMatch(/^> /m);
      for (const slug of slugs('uslugi', false)) expect(txt).toMatch(new RegExp(`\\]\\(https?://[^)]+/uslugi/${slug}/\\)`));
      expect(txt).not.toMatch(/\]\((?!https?:|mailto:|tel:)/);
      expect(txt).toMatch(/fikcyj/i);
      expect(txt).toContain('/cennik/');
      expect(txt).toContain('/faq/');
    });
  }
});

describe('meta', () => {
  test('every public page has a non-empty title and description', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? (e.name === 'admin' || e.name === '_astro' ? [] : walk(join(dir, e.name))) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
      );
    for (const file of walk('dist')) {
      const html = readFileSync(file, 'utf8');
      expect({ file, title: /<title>[^<]+<\/title>/.test(html) }).toEqual({ file, title: true });
      expect({ file, desc: /<meta name="description" content="[^"]+"/.test(html) }).toEqual({ file, desc: true });
    }
  });
});
