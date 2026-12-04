// Generates the demo site photos through OpenRouter.
//   bun scripts/generate-images.ts [--only <out>] [--force]
// Existing files are skipped unless --force is given.

import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { IMAGES, STYLE, type Aspect } from './image-prompts';

// Model chosen 2026-12-04 from GET /api/v1/models (output modality "image"). Gemini 3.1 Flash Image
// ("Nano Banana 2" class): best photorealism per cost among the options, honours image_config
// (aspect_ratio, image_size). Price: $0.00006 per output image token; a 2K image is ~1680 tokens,
// about $0.10 per image, ~$4 for the 39 images (1K would be ~$0.07).
export const MODEL = 'google/gemini-3.1-flash-image';
const IMAGE_SIZE = '2K';
const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

export function buildRequest(prompt: string, model: string, aspect: Aspect = '4:3'): RequestInit {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY is not set (export it before running this script)');
  return {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'X-Title': 'klucz-i-kielnia-demo',
    },
    body: JSON.stringify({
      model,
      modalities: ['image', 'text'],
      image_config: { aspect_ratio: aspect, image_size: IMAGE_SIZE },
      messages: [{ role: 'user', content: `${prompt}\n\nAspect ratio ${aspect}. Photorealistic.` }],
    }),
  };
}

export function extractImage(json: unknown): { bytes: Uint8Array; mime: string } {
  const url = (json as any)?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  const m = typeof url === 'string' ? /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/is.exec(url) : null;
  if (!m) throw new Error('no image in response');
  return { bytes: new Uint8Array(Buffer.from(m[2], 'base64')), mime: m[1].toLowerCase() };
}

const FORMATS: Record<string, { mime: string; encode: (img: sharp.Sharp) => sharp.Sharp }> = {
  jpg: { mime: 'image/jpeg', encode: (i) => i.jpeg({ quality: 85 }) },
  jpeg: { mime: 'image/jpeg', encode: (i) => i.jpeg({ quality: 85 }) },
  png: { mime: 'image/png', encode: (i) => i.png() },
  webp: { mime: 'image/webp', encode: (i) => i.webp({ quality: 85 }) },
};

/** The declared `out` path is the truth: re-encode when the returned mime differs from its extension. */
export async function toDeclaredFormat(bytes: Uint8Array, mime: string, out: string): Promise<Uint8Array> {
  const ext = out.split('.').pop()!.toLowerCase();
  const target = FORMATS[ext];
  if (!target) throw new Error(`unsupported output extension for ${out}`);
  const m = mime === 'image/jpg' ? 'image/jpeg' : mime;
  if (m === target.mime) return bytes;
  return new Uint8Array(await target.encode(sharp(bytes)).toBuffer());
}

class FatalApiError extends Error {}

async function fetchImage(prompt: string, aspect: Aspect) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(ENDPOINT, {
      ...buildRequest(`${STYLE}\n\n${prompt}`, MODEL, aspect),
      signal: AbortSignal.timeout(120_000),
    });
    if (res.ok) return extractImage(await res.json());
    if (res.status === 401 || res.status === 402) {
      throw new FatalApiError('OpenRouter: brak środków / nieprawidłowy klucz (HTTP ' + res.status + ')');
    }
    if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }
    const detail = (await res.text().catch(() => '')).slice(0, 300);
    throw new Error(`OpenRouter responded with HTTP ${res.status}: ${detail}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const oi = args.indexOf('--only');
  const only = oi >= 0 ? args[oi + 1] : undefined;
  const list = only ? IMAGES.filter((i) => i.out === only) : IMAGES;
  if (only && list.length === 0) throw new Error(`--only: unknown image "${only}"`);

  let failed = 0;
  for (const img of list) {
    if (existsSync(img.out) && !force) {
      console.log(`skip   ${img.out}`);
      continue;
    }
    try {
      const { bytes, mime } = await fetchImage(img.prompt, img.aspect);
      const data = await toDeclaredFormat(bytes, mime, img.out);
      await mkdir(dirname(img.out), { recursive: true });
      await writeFile(img.out, data);
      console.log(`wrote  ${img.out} (${Math.round(data.length / 1024)} KB, from ${mime})`);
    } catch (e) {
      if (e instanceof FatalApiError) {
        console.error(e.message);
        process.exit(1);
      }
      failed++;
      console.error(`FAILED ${img.out}: ${(e as Error).message}`);
    }
  }
  if (failed) process.exit(1);
}

if (import.meta.main) await main();
