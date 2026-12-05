import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  faqSchema,
  firmaSchema,
  opiniaSchema,
  poradnikSchema,
  realizacjaSchema,
  stronySchema,
  uslugaSchema,
} from './lib/content-schemas';

const withRef = (ctx: { image: () => any }) => ({ ...ctx, reference });

const uslugi = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/uslugi' }),
  schema: (ctx) => uslugaSchema(withRef(ctx)),
});
const realizacje = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/realizacje' }),
  schema: (ctx) => realizacjaSchema(withRef(ctx)),
});
const poradnik = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/poradnik' }),
  schema: (ctx) => poradnikSchema(withRef(ctx)),
});
const opinie = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/opinie' }),
  schema: (ctx) => opiniaSchema(withRef(ctx)),
});
const faq = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/faq' }),
  schema: (ctx) => faqSchema(withRef(ctx)),
});
const ustawienia = defineCollection({
  loader: glob({ pattern: 'firma.yml', base: './src/content/ustawienia' }),
  schema: (ctx) => firmaSchema(withRef(ctx)),
});
const strony = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/strony' }),
  schema: (ctx) => stronySchema(withRef(ctx)),
});

export const collections = { uslugi, realizacje, poradnik, opinie, faq, ustawienia, strony };
