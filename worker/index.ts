import auth from './auth.js';
import { handleContact } from './contact';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  ALLOWED_DOMAINS: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/auth' || pathname === '/callback' || pathname.startsWith('/oauth/')) {
      return auth.fetch(request, env);
    }
    if (pathname === '/api/kontakt') return handleContact(request);
    if (pathname === '/api' || pathname.startsWith('/api/')) {
      return new Response('Not Found', { status: 404 });
    }
    return env.ASSETS.fetch(request);
  },
};
