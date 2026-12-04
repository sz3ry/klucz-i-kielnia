// Schema.org builders returning plain objects. No astro:* imports so bun test can load this file.
import type { Firma } from '../../content/schemas';
import { isoDate } from '../format';

const CONTEXT = 'https://schema.org';

/** Id of the company node; Service and Article reference it instead of repeating the business. */
export const firmaId = (site: URL): string => new URL('#firma', site).href;

const cities = (names: string[]) => names.map((name) => ({ '@type': 'City', name }));

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const DAY_LABELS: Record<string, number> = { pon: 0, wt: 1, sr: 2, czw: 3, pt: 4, sob: 5, nd: 6, niedz: 6 };

const dayIndex = (label: string, whole: string): number => {
  // "Śr" → "sr": compare without diacritics, case-insensitively.
  const key = label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l');
  const idx = DAY_LABELS[key.replace(/\.$/, '')];
  if (idx === undefined) throw new Error(`Unknown day label "${label}" in opening hours "${whole}" (firma.yml godziny)`);
  return idx;
};

/** "Pon–Pt" → Monday..Friday, "Sob" → Saturday. Throws on anything it does not recognise. */
function days(label: string): string[] {
  const [from, to, ...extra] = label.split(/\s*[–—-]\s*/);
  if (extra.length > 0) throw new Error(`Cannot parse day range "${label}"`);
  const a = dayIndex(from, label);
  const b = to === undefined ? a : dayIndex(to, label);
  if (b < a) throw new Error(`Day range "${label}" goes backwards`);
  return WEEK.slice(a, b + 1);
}

const time = (value: string): string => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) throw new Error(`Cannot parse time "${value}" in firma.yml godziny`);
  return `${m[1].padStart(2, '0')}:${m[2]}`;
};

export function openingHours(godziny: Firma['godziny']) {
  return godziny.map((g) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days(g.dni),
    opens: time(g.od),
    closes: time(g.do),
  }));
}

export function localBusinessJsonLd(firma: Firma, site: URL): object {
  return {
    '@context': CONTEXT,
    '@type': 'HomeAndConstructionBusiness',
    '@id': firmaId(site),
    name: firma.nazwa,
    slogan: firma.haslo,
    url: site.href,
    telephone: firma.telefon,
    email: firma.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: firma.adres.ulica,
      postalCode: firma.adres.kod,
      addressLocality: firma.adres.miasto,
      addressCountry: 'PL',
    },
    openingHoursSpecification: openingHours(firma.godziny),
    areaServed: cities(firma.obszar),
    foundingDate: String(firma.rokZalozenia),
  };
}

export function serviceJsonLd(
  usluga: { title: string; lead: string; cenaOd?: number },
  url: URL,
  firmaIdValue: string,
  areaServed: string[] = [],
): object {
  return {
    '@context': CONTEXT,
    '@type': 'Service',
    name: usluga.title,
    description: usluga.lead,
    url: url.href,
    provider: { '@id': firmaIdValue },
    ...(areaServed.length > 0 && { areaServed: cities(areaServed) }),
    ...(usluga.cenaOd !== undefined && {
      offers: {
        '@type': 'Offer',
        priceSpecification: {
          '@type': 'PriceSpecification',
          price: usluga.cenaOd,
          priceCurrency: 'PLN',
          minPrice: usluga.cenaOd,
        },
      },
    }),
  };
}

/** FAQ answers are mini-Markdown; JSON-LD wants plain text. */
export function stripMarkdown(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1$2')
    .replace(/^[ \t]*[-*][ \t]+/gm, '')
    .trim();
}

export function faqJsonLd(items: { pytanie: string; odpowiedz: string }[]): object {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.pytanie,
      acceptedAnswer: { '@type': 'Answer', text: stripMarkdown(i.odpowiedz) },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; url: URL }[]): object {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url.href,
    })),
  };
}

export function articleJsonLd(
  post: { title: string; lead: string; data: Date; image?: string; firmaNazwa: string },
  url: URL,
  firmaIdValue: string,
): object {
  const org = { '@type': 'Organization', '@id': firmaIdValue, name: post.firmaNazwa };
  return {
    '@context': CONTEXT,
    '@type': 'Article',
    headline: post.title,
    description: post.lead,
    datePublished: isoDate(post.data),
    mainEntityOfPage: url.href,
    ...(post.image && { image: [post.image] }),
    author: org,
    publisher: org,
  };
}
