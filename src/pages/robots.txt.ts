import type { APIRoute } from 'astro';
import { indexable } from '../../publication.mjs';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  // Other crawlers need to fetch the HTML to see its noindex directive.
  const rules = indexable
    ? ['User-agent: *', 'Allow: /', '', 'Sitemap: ' + new URL(base + 'sitemap.xml', site).href]
    : ['User-agent: Baiduspider', 'User-agent: Sogou web spider', 'User-agent: 360Spider',
       'User-agent: YisouSpider', 'Disallow: ' + base];
  return new Response(rules.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
