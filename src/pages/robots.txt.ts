import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'sitemap.xml', site);
  return new Response(`User-agent: *
Allow: /

Sitemap: ${sitemap.href}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
