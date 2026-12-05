import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import {
  firmaSchema,
  opiniaSchema,
  realizacjaSchema,
  uslugaSchema,
} from '../../../src/lib/content-schemas';

const ctx = { image: () => z.string(), reference: () => z.string() };
const fx = (name: string) => readFileSync(new URL(`../fixtures/content/${name}`, import.meta.url), 'utf8');

describe('content schemas', () => {
  test('realizacja fixture written in Sveltia format parses', () => {
    const front = fx('realizacja-sveltia.md').split('---')[1];
    const data = realizacjaSchema(ctx).parse(parse(front));
    expect(data.zdjecieGlowne).toBe('lazienka-po.jpg');
    expect(data.galeria).toEqual([]);
    expect(data.wyrozniona).toBe(false);
    expect(data.budzetOrientacyjny).toBeUndefined();
    expect(data.data).toBeInstanceOf(Date);
  });

  test('image fields reject a remote URL with a message the editor understands', () => {
    const front = parse(fx('realizacja-sveltia.md').split('---')[1]);
    for (const data of [
      { ...front, zdjecieGlowne: 'https://picsum.photos/id/308/1920/1280.webp' },
      { ...front, galeria: [{ zdjecie: '//cdn.example/x.jpg' }] },
    ]) {
      const r = realizacjaSchema(ctx).safeParse(data);
      expect(r.success).toBe(false);
      expect(JSON.stringify(r.error?.issues)).toContain('z biblioteki mediów');
    }
    const usl = uslugaSchema(ctx).safeParse({ title: 'T', lead: 'L', kolejnosc: 1, zdjecie: 'http://x/y.jpg' });
    expect(JSON.stringify(usl.error?.issues)).toContain('z biblioteki mediów');
  });

  const opinia = { autor: 'Anna K.', miejscowosc: 'Toruń', ocena: 5, data: '2026-10-01', tresc: 'Super.' };
  test('opinia with ocena 6 fails', () => {
    expect(() => opiniaSchema(ctx).parse({ ...opinia, ocena: 6 })).toThrow();
  });
  test('opinia without usluga parses', () => {
    expect(opiniaSchema(ctx).parse(opinia).usluga).toBeUndefined();
  });
  test('opinia with empty usluga parses as undefined', () => {
    expect(opiniaSchema(ctx).parse({ ...opinia, usluga: '' }).usluga).toBeUndefined();
  });

  test('usluga without seo and zdjecie parses', () => {
    const u = uslugaSchema(ctx).parse({ title: 'Remont łazienki', lead: 'Krótko.', kolejnosc: 1 });
    expect(u.seo).toBeUndefined();
    expect(u.zdjecie).toBeUndefined();
  });
  test('usluga accepts empty optional strings from the CMS', () => {
    const u = uslugaSchema(ctx).parse({
      title: 'x', lead: 'y', kolejnosc: 1, seo: { title: '', description: '' },
    });
    expect(u.seo?.title).toBeUndefined();
  });
  test('usluga lead over 200 chars fails', () => {
    expect(() => uslugaSchema(ctx).parse({ title: 'x', lead: 'a'.repeat(201), kolejnosc: 1 })).toThrow();
  });

  test('firma fixture parses', () => {
    const f = firmaSchema(ctx).parse(parse(fx('firma.yml')));
    expect(f.adres.miasto).toBe('Toruń');
    expect(f.obszar).toHaveLength(8);
    expect(f.rokZalozenia).toBe(2009);
  });
  test('firma with empty obszar fails', () => {
    expect(() => firmaSchema(ctx).parse({ ...parse(fx('firma.yml')), obszar: [] })).toThrow();
  });
});
