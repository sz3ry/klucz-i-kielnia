// Pure formatting helpers (no astro:* imports, so bun test can load them).

/** "Klucz i Kielnia — remonty i instalacje" → name + tagline. No separator → no tagline. */
export function brandParts(nazwa: string): { name: string; tagline?: string } {
  const [name, ...rest] = nazwa.split(/\s+[—–-]\s+/);
  const tagline = rest.join(' — ').trim();
  return tagline ? { name: name.trim(), tagline } : { name: name.trim() };
}

/** "+48 56 000 00 00" → "tel:+48560000000". */
export function phoneHref(telefon: string): string {
  return `tel:${telefon.replace(/[^\d+]/g, '')}`;
}

/** 18000 → "18 000 zł" (non-breaking spaces, Polish grouping). */
export function formatPrice(value: number): string {
  return `${value.toLocaleString('pl-PL', { useGrouping: 'always' } as Intl.NumberFormatOptions)}\u00a0zł`;
}

/** Date → "16 października 2026". */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** Date → "2026-10-16" for <time datetime>. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Polish plural: 1 dzień, 2–4 dni, 5+ dni; generic three-form helper. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10;
  const t = n % 100;
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many;
}
