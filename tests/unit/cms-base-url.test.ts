import { describe, expect, test } from 'bun:test';
import { injectSiteUrl, resolveSiteUrl } from '../../src/lib/cms-base-url';

describe('cms base url', () => {
  test('replaces all placeholders and trims trailing slash', () => {
    expect(injectSiteUrl('a: __SITE_URL__\nb: __SITE_URL__', 'https://x.pl/')).toBe(
      'a: https://x.pl\nb: https://x.pl',
    );
  });
  test('throws when the placeholder is missing', () => {
    expect(() => injectSiteUrl('base_url: https://x.pl', 'https://y.pl')).toThrow();
  });
  test('falls back to localhost locally', () => {
    expect(resolveSiteUrl({})).toBe('http://localhost:4321');
  });
  test('throws in CI without SITE_URL', () => {
    expect(() => resolveSiteUrl({ CI: 'true' })).toThrow();
  });
  test('uses SITE_URL in CI when set', () => {
    expect(resolveSiteUrl({ CI: 'true', SITE_URL: 'https://x.pl' })).toBe('https://x.pl');
  });
});
