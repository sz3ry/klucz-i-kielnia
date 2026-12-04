import { describe, expect, test } from 'bun:test';
import sharp from 'sharp';
import { toSlug } from '../../../src/lib/slug';
import {
  buildRequest,
  extractImage,
  toDeclaredFormat,
} from '../../../scripts/generate-images';
import { IMAGES, PORADNIK, REALIZACJE, STYLE, USLUGI } from '../../../scripts/image-prompts';

const PNG_B64 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]).toString('base64');
const fixture = (url: string) => ({
  choices: [{ message: { content: '', images: [{ type: 'image_url', image_url: { url } }] } }],
});

describe('extractImage', () => {
  test('extractImage parses data URL from response fixture', () => {
    const img = extractImage(fixture(`data:image/png;base64,${PNG_B64}`));
    expect(img.mime).toBe('image/png');
    expect(Array.from(img.bytes)).toEqual([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
  });

  test('extractImage throws "no image in response" for text-only response', () => {
    const json = { choices: [{ message: { role: 'assistant', content: 'Sorry, I cannot.' } }] };
    expect(() => extractImage(json)).toThrow('no image in response');
    expect(() => extractImage({})).toThrow('no image in response');
  });

  test('extractImage rejects a non-data URL', () => {
    expect(() => extractImage(fixture('https://example.com/a.png'))).toThrow('no image in response');
  });
});

describe('buildRequest', () => {
  test('buildRequest sets modalities image and Authorization header from env', () => {
    process.env.OPENROUTER_API_KEY = 'test-key-123';
    const req = buildRequest('a kitchen', 'vendor/model', '4:3');
    const headers = req.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer test-key-123');
    expect(req.method).toBe('POST');
    const body = JSON.parse(req.body as string);
    expect(body.model).toBe('vendor/model');
    expect(body.modalities).toEqual(['image', 'text']);
    expect(body.image_config.aspect_ratio).toBe('4:3');
    expect(body.messages[0].content).toContain('a kitchen');
    expect(body.messages[0].content).toContain('4:3');
  });

  test('buildRequest fails clearly without a key, and never leaks it', () => {
    const saved = process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    expect(() => buildRequest('x', 'm')).toThrow('OPENROUTER_API_KEY');
    process.env.OPENROUTER_API_KEY = saved;
  });
});

describe('toDeclaredFormat', () => {
  test('png response is written as jpeg to the declared out path', async () => {
    const png = new Uint8Array(await sharp({ create: { width: 8, height: 8, channels: 3, background: '#808080' } }).png().toBuffer());
    const out = await toDeclaredFormat(png, 'image/png', 'src/a/po.jpg');
    expect(Array.from(out.slice(0, 3))).toEqual([0xff, 0xd8, 0xff]);
    expect((await sharp(out).metadata()).format).toBe('jpeg');
  });
  test('matching mime is returned untouched', async () => {
    const bytes = new Uint8Array([1, 2, 3]);
    expect(await toDeclaredFormat(bytes, 'image/jpeg', 'a.jpg')).toBe(bytes);
  });
});

describe('image prompts', () => {
  test('STYLE forbids text and logos', () => {
    expect(STYLE.toLowerCase()).toContain('no text');
  });

  test('has 5 services, 7 realizacje and 4 poradnik articles', () => {
    expect(USLUGI.map((u) => u.slug)).toEqual([
      'hydraulika',
      'elektryka',
      'lazienki-pod-klucz',
      'ogrzewanie-i-pompy-ciepla',
      'wykonczenia-wnetrz',
    ]);
    expect(REALIZACJE).toHaveLength(7);
    expect(PORADNIK).toHaveLength(4);
  });

  test('has 39 images', () => {
    expect(IMAGES.length).toBe(39);
  });

  test('every slug equals toSlug(title)', () => {
    for (const e of [...REALIZACJE, ...PORADNIK]) expect(e.slug).toBe(toSlug(e.title));
  });

  test('realizacje reference existing services, with unique slugs', () => {
    const uslugi = new Set<string>(USLUGI.map((u) => u.slug));
    for (const r of REALIZACJE) expect(uslugi.has(r.usluga)).toBe(true);
    expect(new Set(REALIZACJE.map((r) => r.slug)).size).toBe(7);
  });

  test('each realizacja has glowne, przed, po and 2-3 gallery images', () => {
    for (const r of REALIZACJE) {
      const outs = IMAGES.filter((i) => i.out.startsWith(`src/content/realizacje/${r.slug}/`)).map(
        (i) => i.out.split('/').pop(),
      );
      expect(outs).toContain('glowne.jpg');
      expect(outs).toContain('przed.jpg');
      expect(outs).toContain('po.jpg');
      const gallery = outs.filter((o) => o !== 'glowne.jpg');
      expect(gallery.length).toBeGreaterThanOrEqual(2);
      expect(gallery.length).toBeLessThanOrEqual(3);
    }
  });

  test('each poradnik article, service, hero and owners portrait has an image', () => {
    const outs = IMAGES.map((i) => i.out);
    for (const p of PORADNIK) expect(outs).toContain(`src/content/poradnik/${p.slug}/glowne.jpg`);
    for (const u of USLUGI) expect(outs).toContain(`src/assets/uslugi/${u.slug}.jpg`);
    expect(outs).toContain('src/assets/hero.jpg');
    expect(outs).toContain('src/assets/zespol/marek-i-ewa.jpg');
  });

  test('out paths are unique, ASCII, jpg, with a valid aspect and a prompt', () => {
    expect(new Set(IMAGES.map((i) => i.out)).size).toBe(IMAGES.length);
    for (const i of IMAGES) {
      expect(i.out).toMatch(/^[a-z0-9/._-]+\.jpg$/);
      expect(['16:9', '4:3', '1:1', '3:4']).toContain(i.aspect);
      expect(i.prompt.length).toBeGreaterThan(30);
    }
  });
});
