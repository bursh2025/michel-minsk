import type { APIRoute } from 'astro';
import { path } from '../site';

export const GET: APIRoute = ({ site }) => {
  const locations = ['', 'menu/'].map(segment => new URL(path(segment), site));
  const urls = locations.map(location => `<url><loc>${location}</loc></url>`).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
