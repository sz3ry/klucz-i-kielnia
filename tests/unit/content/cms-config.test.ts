import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import { parse } from 'yaml';
import {
  faqSchema,
  firmaSchema,
  opiniaSchema,
  poradnikSchema,
  realizacjaSchema,
  stronySchema,
  uslugaSchema,
} from '../../../src/lib/content-schemas';

const config = parse(readFileSync('public/admin/config.yml', 'utf8'));
const ctx = { image: () => z.string() };

const folderSchemas: Record<string, any> = {
  uslugi: uslugaSchema(ctx),
  realizacje: realizacjaSchema(ctx),
  opinie: opiniaSchema(ctx),
  faq: faqSchema(ctx),
  poradnik: poradnikSchema(ctx),
};

const isOptional = (t: any): boolean => {
  if (t.isOptional()) return true;
  let cur = t;
  while (cur?._zod?.def) {
    if (cur._zod.def.type === 'default') return true;
    cur = cur._zod.def.innerType;
  }
  return false;
};

const collection = (name: string) => config.collections.find((c: any) => c.name === name);
const fieldsOf = (c: any): any[] =>
  (c.fields ?? c.files[0].fields).filter((f: any) => f.name !== 'body');

describe('Sveltia config.yml', () => {
  test('every folder collection maps to an Astro collection with the same field names', () => {
    for (const [name, schema] of Object.entries(folderSchemas)) {
      const c = collection(name);
      expect(c, name).toBeDefined();
      const names = fieldsOf(c).map((f) => f.name).sort();
      expect(names, name).toEqual(Object.keys(schema.shape).sort());
    }
  });

  test('file collections (firma, strony) cover the schema keys', () => {
    const files = collection('ustawienia').files;
    const firma = files.find((f: any) => f.name === 'firma');
    expect(firma.fields.map((f: any) => f.name).sort()).toEqual(
      Object.keys(firmaSchema(ctx).shape).sort(),
    );
    const strony = collection('strony').files;
    const keys = Object.keys(stronySchema(ctx).shape);
    for (const page of strony) {
      const names = page.fields.map((f: any) => f.name).filter((n: string) => n !== 'body');
      for (const n of names) expect(keys, page.name).toContain(n);
      for (const k of keys.filter((k) => k !== 'pozycje')) expect(names, page.name).toContain(k);
    }
    const cennik = strony.find((p: any) => p.name === 'cennik');
    expect(cennik.fields.map((f: any) => f.name)).toContain('pozycje');
  });

  test('every strony/*.md file has a panel entry and vice versa', () => {
    const onDisk = readdirSync('src/content/strony')
      .filter((f) => f.endsWith('.md'))
      .map((f) => `src/content/strony/${f}`)
      .sort();
    const inPanel = collection('strony').files.map((f: any) => f.file).sort();
    expect(inPanel).toEqual(onDisk);
    for (const page of collection('strony').files) {
      const seo = page.fields.find((f: any) => f.name === 'seo');
      expect(seo?.collapsed, page.name).toBe(true);
      const body = page.fields.find((f: any) => f.name === 'body');
      expect(body?.editor_components, page.name).toEqual([]);
    }
  });

  test('required flags match', () => {
    for (const [name, schema] of Object.entries(folderSchemas)) {
      for (const f of fieldsOf(collection(name))) {
        const zodOptional = isOptional(schema.shape[f.name]);
        const panelOptional = f.required === false;
        expect(panelOptional, `${name}.${f.name}`).toBe(zodOptional);
      }
    }
  });

  test('every field has a Polish label', () => {
    const walk = (fields: any[], path: string) => {
      for (const f of fields) {
        expect(typeof f.label === 'string' && f.label.trim().length > 0, `${path}.${f.name}`).toBe(true);
        expect(f.label, `${path}.${f.name}`).not.toBe(f.name);
        if (f.fields) walk(f.fields, `${path}.${f.name}`);
      }
    };
    for (const c of config.collections) {
      expect(c.label).toBeTruthy();
      if (c.fields) walk(c.fields, c.name);
      for (const file of c.files ?? []) {
        expect(file.label).toBeTruthy();
        walk(file.fields, `${c.name}.${file.name}`);
      }
    }
  });

  test('slug settings enforce ascii', () => {
    expect(config.slug).toMatchObject({ encoding: 'ascii', clean_accents: true });
  });

  test('backend and locale', () => {
    expect(config.backend).toMatchObject({
      name: 'github',
      repo: 'sz3ry/klucz-i-kielnia',
      branch: 'main',
      base_url: '__SITE_URL__',
      auth_scope: 'public_repo',
    });
    expect(config.locale).toBe('pl');
  });

  test('realizacje and poradnik keep images beside the entry', () => {
    for (const name of ['realizacje', 'poradnik']) {
      const c = collection(name);
      expect(c.path).toBe('{{slug}}/index');
      expect(c.media_folder).toBe('');
      expect(c.public_folder).toBe('');
    }
  });

  test('uslugi images are written relative to the md file', () => {
    const c = collection('uslugi');
    expect(c.media_folder).toBe('/src/assets/uslugi');
    expect(c.public_folder).toBe('../../assets/uslugi');
  });

  test('image widgets do not offer "insert from URL" (remote images break the Astro build)', () => {
    const images: any[] = [];
    const walk = (fields: any[] = []) => {
      for (const f of fields) {
        if (f.widget === 'image') images.push(f);
        walk(f.fields);
      }
    };
    for (const c of config.collections) {
      walk(c.fields);
      for (const file of c.files ?? []) walk(file.fields);
    }
    expect(images.length).toBeGreaterThanOrEqual(4);
    for (const f of images) expect({ name: f.name, choose_url: f.choose_url }).toEqual({ name: f.name, choose_url: false });
  });

  test('stock photo providers are limited to those that download the file into the repo', () => {
    // Picsum and Unsplash hotlink (insert a remote URL) in Sveltia 5.4; Pexels and Pixabay upload a copy.
    expect(config.media_libraries?.stock_assets?.providers).toEqual(['pexels', 'pixabay']);
  });
});
