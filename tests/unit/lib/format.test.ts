import { describe, expect, test } from 'bun:test';
import { brandParts, formatDate, formatPrice, isoDate, phoneHref, plural } from '../../../src/lib/format';

describe('format helpers', () => {
  test('brandParts splits name and tagline on a dash', () => {
    expect(brandParts('Klucz i Kielnia — remonty i instalacje')).toEqual({
      name: 'Klucz i Kielnia',
      tagline: 'remonty i instalacje',
    });
    expect(brandParts('Klucz i Kielnia')).toEqual({ name: 'Klucz i Kielnia' });
  });

  test('phoneHref keeps digits and plus', () => {
    expect(phoneHref('+48 56 000 00 00')).toBe('tel:+48560000000');
  });

  test('formatPrice groups thousands with nbsp', () => {
    expect(formatPrice(18000)).toBe('18 000 zł');
    expect(formatPrice(1200)).toBe('1 200 zł');
    expect(formatPrice(250)).toBe('250 zł');
  });

  test('formatDate and isoDate', () => {
    const d = new Date('2026-10-16');
    expect(formatDate(d)).toBe('16 października 2026');
    expect(isoDate(d)).toBe('2026-10-16');
  });

  test('plural', () => {
    const dni = (n: number) => `${n} ${plural(n, 'dzień', 'dni', 'dni')}`;
    expect(dni(1)).toBe('1 dzień');
    expect(plural(3, 'opinia', 'opinie', 'opinii')).toBe('opinie');
    expect(plural(5, 'opinia', 'opinie', 'opinii')).toBe('opinii');
    expect(plural(12, 'opinia', 'opinie', 'opinii')).toBe('opinii');
    expect(plural(22, 'opinia', 'opinie', 'opinii')).toBe('opinie');
  });
});
