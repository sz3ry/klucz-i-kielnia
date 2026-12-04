// Deterministic placeholder photos at every declared `out` path in image-prompts.ts, used until the
// real ones come from generate-images.ts (`bun scripts/generate-images.ts --force` overwrites them).
//   bun scripts/placeholder-images.ts
// Existing files are skipped, the same rule as generate-images.ts. No text in the image.

import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { IMAGES, type Aspect } from './image-prompts';

const SIZES: Record<Aspect, [number, number]> = {
  '16:9': [1600, 900],
  '4:3': [1600, 1200],
  '1:1': [1600, 1600],
  '3:4': [1200, 1600],
};

// Muted graphite and terracotta pairs; the path hash picks one so every file looks the same on each run.
const TONES: [string, string][] = [
  ['#3b3e42', '#5a5f64'],
  ['#8a5a44', '#b07a5e'],
  ['#45484c', '#7d6a5f'],
  ['#6e4b3c', '#3f4246'],
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export async function placeholder(out: string, aspect: Aspect): Promise<Buffer> {
  const [w, h] = SIZES[aspect];
  const [from, to] = TONES[hash(out) % TONES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
  </linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
</svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 70 }).toBuffer();
}

if (import.meta.main) {
  let made = 0;
  for (const img of IMAGES) {
    if (existsSync(img.out)) continue;
    await mkdir(dirname(img.out), { recursive: true });
    await writeFile(img.out, await placeholder(img.out, img.aspect));
    made++;
    console.log(`placeholder ${img.out}`);
  }
  console.log(`${made} created, ${IMAGES.length - made} skipped`);
}
