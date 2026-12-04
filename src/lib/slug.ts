/** Same rule as Sveltia CMS slugs: ASCII, lowercase, hyphens. `ł` needs an explicit map (NFD does not decompose it). */
const EXTRA: Record<string, string> = { ł: 'l', Ł: 'L', ø: 'o', đ: 'd' };

export function toSlug(title: string): string {
  return title
    .replace(/[łŁøđ]/g, (c) => EXTRA[c] ?? c)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
