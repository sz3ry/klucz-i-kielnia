import { describe, expect, test } from 'bun:test';
import worker from '../../../worker/index';

const env = {
  ASSETS: { fetch: async () => new Response('asset') },
  GITHUB_CLIENT_ID: '',
  GITHUB_CLIENT_SECRET: '',
  ALLOWED_DOMAINS: '',
};

describe('worker router', () => {
  test('GET / is served from ASSETS', async () => {
    const res = await worker.fetch(new Request('https://x/'), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('asset');
  });

  test('POST /api/kontakt goes to contact handler', async () => {
    const res = await worker.fetch(
      new Request('https://x/api/kontakt', { method: 'POST', body: new URLSearchParams({ imie: 'a' }) }),
      env,
    );
    expect(res.status).toBe(303);
    expect(res.headers.get('Location')).toBe('/kontakt/blad/');
  });

  test('GET /api/nieznane returns 404', async () => {
    const res = await worker.fetch(new Request('https://x/api/nieznane'), env);
    expect(res.status).toBe(404);
  });

  test('GET /auth without configured client returns auth error page, not 500', async () => {
    const res = await worker.fetch(new Request('https://x/auth?provider=github&site_id=x'), env);
    expect(res.status).toBeLessThan(500);
    expect(res.status).toBeGreaterThanOrEqual(200);
    expect((await res.text()).length).toBeGreaterThan(0);
  });
});
