import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { getCompany } from '../lib/company';
import { brandParts } from '../lib/format';
import { stripMarkdown } from '../lib/seo/jsonld';

// llms.txt (https://llmstxt.org): a Markdown summary of the site for language models.
// Generated from the content collections, so it never drifts from the pages. Links are absolute.
export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('http://localhost:4321');
  const abs = (path: string) => new URL(path, base).href;
  const firma = await getCompany();
  const { name, tagline } = brandParts(firma.nazwa);

  const services = (await getCollection('uslugi')).sort((a, b) => a.data.kolejnosc - b.data.kolejnosc);
  const faq = (await getCollection('faq')).sort((a, b) => a.data.kolejnosc - b.data.kolejnosc);
  const guides = (await getCollection('poradnik')).sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
  const cennik = await getEntry('strony', 'cennik');
  const { adres } = firma;

  const lines = [
    `# ${name}`,
    '',
    `> ${tagline ? `${name}: ${tagline}` : name}. ${firma.haslo}. Firma z siedzibą w mieście ${adres.miasto}, działa od ${firma.rokZalozenia} roku w promieniu ${firma.promienKm} km. Obszar: ${firma.obszar.join(', ')}.`,
    '',
    '**To jest fikcyjna firma, a ta strona to demonstracja.** Dane kontaktowe i ceny są przykładowe i nie dotyczą żadnej prawdziwej usługi.',
    '',
    '## Usługi',
    '',
    ...services.map((s) => `- [${s.data.title}](${abs(`/uslugi/${s.id}/`)}): ${s.data.lead}`),
    '',
    '## Cennik',
    '',
    `- [Cennik orientacyjny](${abs('/cennik/')}): widełki cen robocizny, ceny brutto.`,
    ...(cennik?.data.pozycje ?? []).map(
      (p) => `- ${p.nazwa}: ${p.cena}${p.jednostka ? ` (${p.jednostka})` : ''}`,
    ),
    '',
    '## Najczęstsze pytania',
    '',
    `- [Wszystkie pytania i odpowiedzi](${abs('/faq/')})`,
    ...faq.map((f) => `- ${f.data.pytanie} ${stripMarkdown(f.data.odpowiedz).replace(/\s+/g, ' ')}`),
    '',
    '## Więcej',
    '',
    `- [Realizacje](${abs('/realizacje/')}): zakończone remonty ze zdjęciami.`,
    `- [Opinie klientów](${abs('/opinie/')})`,
    ...guides.map((g) => `- [${g.data.title}](${abs(`/poradnik/${g.id}/`)}): ${g.data.lead}`),
    '',
    '## Kontakt',
    '',
    `- [Strona kontaktowa](${abs('/kontakt/')})`,
    `- Telefon: ${firma.telefon}`,
    `- E-mail: ${firma.email}`,
    `- Adres: ${adres.ulica}, ${adres.kod} ${adres.miasto}`,
    ...firma.godziny.map((g) => `- Godziny, ${g.dni}: ${g.od}–${g.do}`),
    '',
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
