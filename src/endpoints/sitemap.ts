import type { APIRoute } from 'astro';
import { site as content } from '../data/content';
import { projects, projectUrl } from '../data/projects';
import { scenarios, scenarioUrl } from '../data/scenarios';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const paths = [
    ...content.navigation.map(item => base + item.path),
    ...projects.map(projectUrl),
    ...scenarios.map(scenarioUrl),
  ];
  const urls = paths.map(path => {
    const url = new URL(path, site);
    // Only canonical HTML paths belong in the sitemap, never filters or fragments.
    if (url.origin !== site?.origin || !url.pathname.startsWith(base) || url.search || url.hash) {
      throw new Error('Invalid sitemap path: ' + path);
    }
    return '  <url><loc>' + url.href.replaceAll('&', '&amp;') + '</loc></url>';
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
