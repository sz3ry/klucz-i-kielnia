// Zod shapes for all content collections. No `astro:content` import here so `bun test` can load this
// file directly; content.config.ts passes Astro's real `image` and `reference` helpers.
//
// Kept outside src/content on purpose: the demo reset replaces that directory with the demo-seed tag.
//
// Sveltia CMS (Task 5) writes the content files and a test there compares config.yml fields with the keys below.
//
// Empty values: Sveltia may write `key: ''` or omit the key for an empty optional field. Optional
// strings/numbers/references go through `blank()` so both mean "not set".
//
// IMAGE PATHS (verified with a real `astro build`): a bare relative path next to the entry, e.g.
// `zdjecieGlowne: lazienka-po.jpg` (no `./`), IS resolved by Astro's image() helper (a missing file
// errors with ImageNotFound `./lazienka-po.jpg`). So Sveltia needs no `public_folder: './'` workaround
// just for Astro to accept the path; media_folder next to the entry is enough.
import { z } from 'astro/zod';
import type { ZodType } from 'astro/zod';

export type SchemaCtx = {
  image: () => ZodType;
  reference?: (collection: string) => ZodType;
};

/** Treat '' (and null from a cleared YAML field) as undefined. */
const blank = <T extends ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), schema.optional());

/**
 * An image the editor picked from the media library. A remote URL would pass Astro's image() but
 * fail the build later (MissingImageDimension), so reject it here with a message the editor reads.
 */
const localImage = (ctx: SchemaCtx) =>
  z
    .string()
    .refine((v) => !/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(v), {
      message: 'Zdjęcie musi być plikiem wybranym z biblioteki mediów, nie linkiem do innej strony.',
    })
    .pipe(ctx.image());

const ref = (ctx: SchemaCtx, collection: string): ZodType =>
  ctx.reference ? ctx.reference(collection) : z.string();

const seo = z
  .object({ title: blank(z.string()), description: blank(z.string()) })
  .optional();

export const uslugaSchema = (ctx: SchemaCtx) =>
  z.object({
    title: z.string(),
    lead: z.string().max(200),
    cenaOd: blank(z.coerce.number()),
    kolejnosc: z.coerce.number(),
    zdjecie: blank(localImage(ctx)),
    seo,
  });

export const realizacjaSchema = (ctx: SchemaCtx) =>
  z.object({
    title: z.string(),
    data: z.coerce.date(),
    miejscowosc: z.string(),
    usluga: ref(ctx, 'uslugi'),
    czasTrwaniaDni: z.coerce.number(),
    budzetOrientacyjny: blank(z.string()),
    zdjecieGlowne: localImage(ctx),
    galeria: z
      .array(z.object({ zdjecie: localImage(ctx), podpis: blank(z.string()) }))
      .default([]),
    wyrozniona: z.boolean().default(false),
    seo,
  });

export const opiniaSchema = (ctx: SchemaCtx) =>
  z.object({
    autor: z.string(),
    miejscowosc: z.string(),
    ocena: z.coerce.number().int().min(1).max(5),
    data: z.coerce.date(),
    tresc: z.string().max(800),
    usluga: blank(ref(ctx, 'uslugi')),
  });

export const faqSchema = (_ctx: SchemaCtx) =>
  z.object({
    pytanie: z.string(),
    odpowiedz: z.string(),
    kategoria: z.enum(['ogolne', 'ceny', 'terminy', 'gwarancja']),
    kolejnosc: z.coerce.number(),
  });

export const poradnikSchema = (ctx: SchemaCtx) =>
  z.object({
    title: z.string(),
    data: z.coerce.date(),
    lead: z.string(),
    zdjecie: blank(localImage(ctx)),
    seo,
  });

export const firmaSchema = (_ctx: SchemaCtx) =>
  z.object({
    nazwa: z.string(),
    haslo: z.string(),
    adres: z.object({ ulica: z.string(), kod: z.string(), miasto: z.string() }),
    telefon: z.string(),
    email: z.string(),
    nip: z.string(),
    godziny: z.array(z.object({ dni: z.string(), od: z.string(), do: z.string() })),
    obszar: z.array(z.string()).min(1),
    promienKm: z.coerce.number(),
    rokZalozenia: z.coerce.number(),
  });

export const stronySchema = (_ctx: SchemaCtx) =>
  z.object({
    title: z.string(),
    lead: z.string(),
    seo,
    // Only used by cennik.md.
    pozycje: z
      .array(
        z.object({
          nazwa: z.string(),
          cena: z.string(),
          jednostka: blank(z.string()),
          uwagi: blank(z.string()),
        }),
      )
      .optional(),
  });

export type Firma = z.infer<ReturnType<typeof firmaSchema>>;
