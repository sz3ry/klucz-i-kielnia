import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';

describe('dist smoke', () => {
  test('build produces index.html in dist and dist-indexed', () => {
    expect(existsSync('dist/index.html')).toBe(true);
    expect(existsSync('dist-indexed/index.html')).toBe(true);
  });
});
