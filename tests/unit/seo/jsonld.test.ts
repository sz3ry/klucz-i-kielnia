import { describe, expect, test } from 'bun:test';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  localBusinessJsonLd,
  openingHours,
  serviceJsonLd,
} from '../../../src/lib/seo/jsonld';
import { pageMeta } from '../../../src/lib/seo/meta';

const firma = {
  nazwa: 'Klucz i Kielnia — remonty i instalacje',
  haslo: 'Remont bez niespodzianek',
  adres: { ulica: 'ul. Przykładowa 12', kod: '87-100', miasto: 'Toruń' },
  telefon: '+48 56 000 00 00',
  email: 'kontakt@klucz-i-kielnia.example',
  nip: '000-000-00-00',
  godziny: [
    { dni: 'Pon–Pt', od: '7:00', do: '17:00' },
    { dni: 'Sob', od: '8:00', do: '13:00' },
  ],
  obszar: ['Toruń', 'Lubicz'],
  promienKm: 40,
  rokZalozenia: 2009,
};
const site = new URL('https://example.pl/');

describe('localBusinessJsonLd', () => {
  const ld: any = localBusinessJsonLd(firma, site);

  test('has HomeAndConstructionBusiness type and PL address', () => {
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('HomeAndConstructionBusiness');
    expect(ld['@id']).toBe('https://example.pl/#firma');
    expect(ld.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'ul. Przykładowa 12',
      postalCode: '87-100',
      addressLocality: 'Toruń',
      addressCountry: 'PL',
    });
    expect(ld.areaServed).toEqual([
      { '@type': 'City', name: 'Toruń' },
      { '@type': 'City', name: 'Lubicz' },
    ]);
    expect(ld.foundingDate).toBe('2009');
  });

  test('maps Polish day labels to schema.org days', () => {
    expect(ld.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '07:00',
        closes: '17:00',
      },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '08:00', closes: '13:00' },
    ]);
  });

  test('unknown day label fails loudly', () => {
    expect(() => openingHours([{ dni: 'Poniedziałkowo', od: '7:00', do: '8:00' }])).toThrow(/Poniedziałkowo/);
    expect(() => openingHours([{ dni: 'Pon–Xyz', od: '7:00', do: '8:00' }])).toThrow(/Xyz/);
  });
});

describe('serviceJsonLd', () => {
  const url = new URL('https://example.pl/uslugi/elektryka/');
  test('omits offers when cenaOd missing', () => {
    const ld: any = serviceJsonLd({ title: 'Elektryka', lead: 'L' }, url, 'https://example.pl/#firma', ['Toruń']);
    expect(ld['@type']).toBe('Service');
    expect(ld.provider).toEqual({ '@id': 'https://example.pl/#firma' });
    expect(ld.offers).toBeUndefined();
  });
  test('adds priceSpecification when cenaOd set', () => {
    const ld: any = serviceJsonLd({ title: 'E', lead: 'L', cenaOd: 1200 }, url, 'x', ['Toruń']);
    expect(ld.offers.priceSpecification).toEqual({
      '@type': 'PriceSpecification',
      price: 1200,
      priceCurrency: 'PLN',
      minPrice: 1200,
    });
  });
});

describe('faqJsonLd', () => {
  test('strips markdown from answers', () => {
    const ld: any = faqJsonLd([
      { pytanie: 'Q?', odpowiedz: 'To **ważne** i *kursywa* z [linkiem](/kontakt/).\n\n- jeden\n- dwa' },
    ]);
    expect(ld['@type']).toBe('FAQPage');
    const text = ld.mainEntity[0].acceptedAnswer.text;
    expect(text).toBe('To ważne i kursywa z linkiem.\n\njeden\ndwa');
    expect(ld.mainEntity[0]['@type']).toBe('Question');
  });
});

describe('breadcrumbJsonLd', () => {
  test('positions start at 1', () => {
    const ld: any = breadcrumbJsonLd([
      { name: 'A', url: new URL('https://example.pl/') },
      { name: 'B', url: new URL('https://example.pl/b/') },
    ]);
    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement.map((i: any) => i.position)).toEqual([1, 2]);
    expect(ld.itemListElement[1].item).toBe('https://example.pl/b/');
  });
});

describe('articleJsonLd', () => {
  test('has dates, image, author and publisher', () => {
    const ld: any = articleJsonLd(
      { title: 'T', lead: 'L', data: new Date('2026-10-16'), image: 'https://example.pl/i.jpg', firmaNazwa: 'Klucz' },
      new URL('https://example.pl/poradnik/t/'),
      'https://example.pl/#firma',
    );
    expect(ld['@type']).toBe('Article');
    expect(ld.datePublished).toBe('2026-10-16');
    expect(ld.image).toEqual(['https://example.pl/i.jpg']);
    expect(ld.author['@id']).toBe('https://example.pl/#firma');
    expect(ld.publisher.name).toBe('Klucz');
    expect(ld.mainEntityOfPage).toBe('https://example.pl/poradnik/t/');
  });
});

describe('pageMeta', () => {
  test('falls back to title and lead when seo is missing or blank', () => {
    expect(pageMeta({ title: 'T', lead: 'L' })).toEqual({ title: 'T', description: 'L' });
    expect(pageMeta({ title: 'T', lead: 'L', seo: {} })).toEqual({ title: 'T', description: 'L' });
    expect(pageMeta({ title: 'T', lead: 'L', seo: { title: 'ST', description: 'SD' } })).toEqual({
      title: 'ST',
      description: 'SD',
    });
  });
});
