import { describe, expect, test } from 'bun:test';
import { handleContact } from '../../../worker/contact';

const ok = {
  imie: 'Jan',
  telefon: '600000000',
  wiadomosc: 'Proszę o wycenę remontu łazienki.',
  zgoda: 'on',
};

function post(fields: Record<string, string>) {
  return handleContact(
    new Request('https://x/api/kontakt', { method: 'POST', body: new URLSearchParams(fields) }),
  );
}

function expectRedirect(res: Response, path: string) {
  expect(res.status).toBe(303);
  expect(res.headers.get('Location')).toBe(path);
}

describe('handleContact', () => {
  test('valid submission redirects 303 to /kontakt/dziekujemy/', async () => {
    expectRedirect(await post(ok), '/kontakt/dziekujemy/');
  });

  test('valid multipart submission redirects 303 to /kontakt/dziekujemy/', async () => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(ok)) fd.set(k, v);
    const res = await handleContact(new Request('https://x/api/kontakt', { method: 'POST', body: fd }));
    expectRedirect(res, '/kontakt/dziekujemy/');
  });

  test('missing contact (no telefon and no email) redirects 303 to /kontakt/blad/', async () => {
    const { telefon: _t, ...rest } = ok;
    expectRedirect(await post(rest), '/kontakt/blad/');
  });

  test('missing zgoda redirects to /kontakt/blad/', async () => {
    const { zgoda: _z, ...rest } = ok;
    expectRedirect(await post(rest), '/kontakt/blad/');
  });

  test('wiadomosc shorter than 10 or longer than 2000 chars redirects to /kontakt/blad/', async () => {
    expectRedirect(await post({ ...ok, wiadomosc: 'krótka' }), '/kontakt/blad/');
    expectRedirect(await post({ ...ok, wiadomosc: 'a'.repeat(2001) }), '/kontakt/blad/');
  });

  test('imie longer than 100 chars redirects to /kontakt/blad/', async () => {
    expectRedirect(await post({ ...ok, imie: 'a'.repeat(101) }), '/kontakt/blad/');
  });

  test('filled honeypot firma_www redirects to /kontakt/dziekujemy/ silently', async () => {
    expectRedirect(await post({ imie: '', firma_www: 'spam.example' }), '/kontakt/dziekujemy/');
  });

  test('GET returns 405 with Allow: POST', async () => {
    const res = await handleContact(new Request('https://x/api/kontakt'));
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  test('application/json body returns 415', async () => {
    const res = await handleContact(
      new Request('https://x/api/kontakt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ok),
      }),
    );
    expect(res.status).toBe(415);
  });

  test('malformed multipart body returns 400, never throws', async () => {
    const res = await handleContact(
      new Request('https://x/api/kontakt', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data; boundary=abc' },
        body: 'this is not multipart',
      }),
    );
    expect(res.status).toBe(400);
  });
});
