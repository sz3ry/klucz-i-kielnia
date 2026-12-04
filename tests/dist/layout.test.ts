import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const home = readFileSync('dist/index.html', 'utf8');
const homeIndexed = readFileSync('dist-indexed/index.html', 'utf8');

const robotsNoindex = /<meta\s+name="robots"\s+content="noindex, nofollow"\s*\/?>/;

describe('base layout (dist/index.html)', () => {
  test('html has lang pl', () => {
    expect(home).toMatch(/<html[^>]*\slang="pl"/);
  });

  test('footer contains "Firma fikcyjna — strona demonstracyjna"', () => {
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    expect(footer).toContain('Firma fikcyjna — strona demonstracyjna');
  });

  test('robots noindex present in dist/index.html', () => {
    expect(home).toMatch(robotsNoindex);
  });

  test('no robots noindex in dist-indexed/index.html', () => {
    expect(homeIndexed).not.toMatch(/name="robots"[^>]*noindex/);
  });

  test('canonical is absolute and ends with /', () => {
    const href = home.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
    expect(href).toBeDefined();
    expect(href).toMatch(/^https?:\/\/[^/]+\/(.*\/)?$/);
  });

  test('no <script> tags other than ld+json', () => {
    const scripts = home.match(/<script\b[^>]*>/g) ?? [];
    for (const tag of scripts) {
      expect(tag).toContain('type="application/ld+json"');
    }
  });
});
