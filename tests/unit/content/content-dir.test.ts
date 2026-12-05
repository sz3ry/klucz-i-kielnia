import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// The "Przywróć demo" workflow replaces src/content and src/assets wholesale with the demo-seed tag.
// Code kept there would silently roll back to the tagged version on every reset.
const CONTENT_EXT = /\.(md|ya?ml|json|jpe?g|png|webp|avif|gif|svg)$/i;

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
  );

describe('demo reset scope', () => {
  test('src/content and src/assets hold only content files, no code', () => {
    const code = ['src/content', 'src/assets'].flatMap(files).filter((f) => !CONTENT_EXT.test(f));
    expect(code).toEqual([]);
  });

  test('reset workflow restores exactly src/content and src/assets', () => {
    const yml = readFileSync('.github/workflows/reset-demo.yml', 'utf8');
    expect(yml).toContain('git checkout demo-seed -- src/content src/assets');
  });
});
