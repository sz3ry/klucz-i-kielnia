import { expect, test } from 'bun:test';
import { toSlug } from '../../../src/lib/slug';

test('toSlug transliterates Polish letters', () => {
  expect(toSlug('Łazienka na Bydgoskim Przedmieściu')).toBe('lazienka-na-bydgoskim-przedmiesciu');
});
test('toSlug collapses punctuation and dashes', () => {
  expect(toSlug('Pompa ciepła — Złotoria')).toBe('pompa-ciepla-zlotoria');
});
test('toSlug trims and drops symbols', () => {
  expect(toSlug('  Żółć & Gęś  ')).toBe('zolc-ges');
});
