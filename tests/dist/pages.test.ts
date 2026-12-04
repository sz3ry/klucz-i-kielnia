import { describe, expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const DIST = 'dist';

const read = (route: string) => readFileSync(join(DIST, route, route.endsWith('.html') ? '' : 'index.html'), 'utf8');

/** All public HTML pages (the CMS panel under /admin/ is not ours). */
function htmlFiles(dir = DIST): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return path === join(DIST, 'admin') ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}
const pages = htmlFiles();

const frontmatter = (file: string) => parse(readFileSync(file, 'utf8').split(/^---$/m)[1]);
const serviceSlugs = readdirSync('src/content/uslugi')
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''));
const projectSlugs = readdirSync('src/content/realizacje').filter((d) =>
  existsSync(join('src/content/realizacje', d, 'index.md')),
);
const guideSlugs = readdirSync('src/content/poradnik').filter((d) =>
  existsSync(join('src/content/poradnik', d, 'index.md')),
);

const ROUTES = [
  '/',
  '/uslugi/',
  '/realizacje/',
  '/opinie/',
  '/cennik/',
  '/faq/',
  '/kontakt/',
  '/kontakt/dziekujemy/',
  '/kontakt/blad/',
  '/poradnik/',
  '/jak-zbudowana-jest-ta-strona/',
];

/** Text a visitor can see: tags, scripts, styles and comments removed. */
const visibleText = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');

describe('pages', () => {
  test('every route from the route list exists in dist', () => {
    for (const route of ROUTES) expect(existsSync(join(DIST, route, 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, '404.html'))).toBe(true);
  });

  test('every service and every realizacja has its own page', () => {
    expect(serviceSlugs.length).toBeGreaterThan(0);
    expect(projectSlugs.length).toBeGreaterThan(0);
    for (const slug of serviceSlugs) expect(existsSync(join(DIST, 'uslugi', slug, 'index.html'))).toBe(true);
    for (const slug of projectSlugs) expect(existsSync(join(DIST, 'realizacje', slug, 'index.html'))).toBe(true);
    for (const slug of guideSlugs) expect(existsSync(join(DIST, 'poradnik', slug, 'index.html'))).toBe(true);
  });

  test('realizacja page links to its service page', () => {
    for (const slug of projectSlugs) {
      const { usluga } = frontmatter(join('src/content/realizacje', slug, 'index.md'));
      expect(read(`/realizacje/${slug}/`)).toContain(`href="/uslugi/${usluga}/"`);
    }
  });

  test('listing pages link to every detail page', () => {
    const services = read('/uslugi/');
    for (const slug of serviceSlugs) expect(services).toContain(`href="/uslugi/${slug}/"`);
    const projects = read('/realizacje/');
    for (const slug of projectSlugs) expect(projects).toContain(`href="/realizacje/${slug}/"`);
    const guides = read('/poradnik/');
    for (const slug of guideSlugs) expect(guides).toContain(`href="/poradnik/${slug}/"`);
  });

  test('contact form posts to /api/kontakt and has honeypot firma_www', () => {
    const html = read('/kontakt/');
    const form = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/)?.[0] ?? '';
    expect(form).toMatch(/<form\b[^>]*method="post"/);
    expect(form).toMatch(/<form\b[^>]*action="\/api\/kontakt"/);

    const input = (name: string) => form.match(new RegExp(`<(?:input|textarea)\\b[^>]*name="${name}"[^>]*>`))?.[0] ?? '';
    const honeypot = input('firma_www');
    expect(honeypot).toContain('tabindex="-1"');
    expect(honeypot).toContain('autocomplete="off"');

    expect(input('imie')).toContain('required');
    expect(input('imie')).toContain('maxlength="100"');
    expect(input('telefon')).toContain('maxlength="50"');
    expect(input('email')).toContain('maxlength="200"');
    expect(input('wiadomosc')).toContain('required');
    expect(input('wiadomosc')).toContain('minlength="10"');
    expect(input('wiadomosc')).toContain('maxlength="2000"');
    expect(input('zgoda')).toContain('type="checkbox"');
    expect(input('zgoda')).toContain('required');
  });

  test('thank-you and error pages link back to the form', () => {
    const thanks = read('/kontakt/dziekujemy/');
    expect(visibleText(thanks)).toContain('Dziękujemy — to demo, wiadomość nie została wysłana');
    expect(thanks).toMatch(/href="\/kontakt\/(#formularz)?"/);
    expect(read('/kontakt/blad/')).toMatch(/href="\/kontakt\/(#formularz)?"/);
  });

  test('404 page is in Polish', () => {
    const html = readFileSync(join(DIST, '404.html'), 'utf8');
    expect(html).toMatch(/<html[^>]*lang="pl"/);
    expect(visibleText(html)).toMatch(/nie istnieje|nie znaleźliśmy/i);
  });

  test('no page contains "undefined" or "null" as visible text', () => {
    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      const text = visibleText(html);
      const alts = [...html.matchAll(/\balt="([^"]*)"/g)].map((m) => m[1]).join(' ');
      expect({ file, hit: `${text} ${alts}`.match(/\b(undefined|null|NaN)\b/)?.[0] }).toEqual({ file, hit: undefined });
    }
  });

  test('all <img> have non-empty alt and width/height', () => {
    let count = 0;
    for (const file of pages) {
      for (const [tag] of readFileSync(file, 'utf8').matchAll(/<img\b[^>]*>/g)) {
        count++;
        expect({ file, tag, alt: /\balt="[^"\s][^"]*"/.test(tag) }).toEqual({ file, tag, alt: true });
        expect(tag).toMatch(/\bwidth="\d+"/);
        expect(tag).toMatch(/\bheight="\d+"/);
      }
    }
    expect(count).toBeGreaterThan(0);
  });

  test('images are served as AVIF/WebP and only the hero is eager', () => {
    const home = read('/');
    expect(home).toContain('type="image/avif"');
    expect(home).toContain('type="image/webp"');
    const eager = home.match(/<img\b[^>]*loading="eager"[^>]*>/g) ?? [];
    expect(eager.length).toBe(1);
    expect(eager[0]).toContain('fetchpriority="high"');
  });

  test('no public page ships JavaScript (only ld+json)', () => {
    for (const file of pages) {
      for (const [tag] of readFileSync(file, 'utf8').matchAll(/<script\b[^>]*>/g)) {
        expect({ file, tag }).toEqual({ file, tag: expect.stringContaining('application/ld+json') });
      }
    }
  });

  test('detail pages have visible breadcrumbs', () => {
    for (const route of [`/uslugi/${serviceSlugs[0]}/`, `/realizacje/${projectSlugs[0]}/`, `/poradnik/${guideSlugs[0]}/`]) {
      expect(read(route)).toMatch(/<nav[^>]*aria-label="Okruszki"/);
    }
  });

  test('company data comes from firma.yml (header, footer, area list)', () => {
    const firma = parse(readFileSync('src/content/ustawienia/firma.yml', 'utf8'));
    const home = read('/');
    const text = visibleText(home);
    expect(text).toContain(firma.telefon);
    expect(text).toContain(firma.email);
    for (const town of firma.obszar) expect(text).toContain(town);
    expect(home).toContain(`og:site_name" content="${firma.nazwa.split(' — ')[0]}"`);
  });
});

describe('sitemap', () => {
  test('form result pages are not in the sitemap', () => {
    const xml = readdirSync(DIST)
      .filter((f) => /^sitemap-\d+\.xml$/.test(f))
      .map((f) => readFileSync(join(DIST, f), 'utf8'))
      .join('');
    expect(xml).toContain('/kontakt/</loc>');
    expect(xml).not.toContain('/kontakt/dziekujemy/');
    expect(xml).not.toContain('/kontakt/blad/');
  });
});

describe('listing page meta comes from strony singletons', () => {
  const unescape = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  for (const [id, route] of [
    ['uslugi', '/uslugi/'],
    ['realizacje', '/realizacje/'],
    ['opinie', '/opinie/'],
    ['faq', '/faq/'],
    ['poradnik', '/poradnik/'],
  ]) {
    test(`${route} uses strony/${id}.md`, () => {
      const fm = frontmatter(`src/content/strony/${id}.md`);
      const html = read(route);
      expect(unescape(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')).toBe(fm.seo?.title ?? fm.title);
      expect(unescape(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')).toBe(
        fm.seo?.description ?? fm.lead,
      );
      expect(visibleText(html)).toContain(fm.lead);
    });
  }
});
