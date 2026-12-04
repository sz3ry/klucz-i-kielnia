import { describe, expect, test } from 'bun:test';
import { miniMarkdown } from '../../../src/lib/mini-markdown';

describe('miniMarkdown', () => {
  test('paragraphs, joined lines', () => {
    expect(miniMarkdown('Jeden\ndwa\n\nTrzy')).toBe('<p>Jeden dwa</p><p>Trzy</p>');
  });
  test('bold, italic, links', () => {
    expect(miniMarkdown('**5 lat** i *na piśmie*, [cennik](/cennik/)')).toBe(
      '<p><strong>5 lat</strong> i <em>na piśmie</em>, <a href="/cennik/">cennik</a></p>',
    );
  });
  test('lists', () => {
    expect(miniMarkdown('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>');
  });
  test('drops protocol-relative links', () => {
    expect(miniMarkdown('[x](//evil.example/a)')).toBe('<p>x</p>');
  });
  test('escapes HTML and drops unsafe links', () => {
    expect(miniMarkdown('<script>x</script> [k](javascript:alert)')).toBe(
      '<p>&lt;script&gt;x&lt;/script&gt; k</p>',
    );
  });
});
