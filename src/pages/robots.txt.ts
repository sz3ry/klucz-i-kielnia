import type { APIRoute } from 'astro';
import { isIndexingAllowed } from '../lib/indexing';

export const GET: APIRoute = ({ site }) => {
  const lines = isIndexingAllowed()
    ? ['User-agent: *', 'Allow: /', 'Disallow: /admin/', '', `Sitemap: ${new URL('sitemap-index.xml', site).href}`]
    : ['User-agent: *', 'Disallow: /', 'Disallow: /admin/'];
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
