import { getAllEssays } from '@/lib/server/essays.server';
import { SITE_URL } from '@/lib/site';

// Essays are read from disk at build time; the Cloudflare Worker has no source checkout.
export const dynamic = 'force-static';

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function lastmod(value?: string) {
  if (!value) return '';
  const day = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : '';
}

export async function GET() {
  const essays = await getAllEssays();
  const newest = lastmod(essays[0]?.metadata.date);
  const staticRoutes = [
    { path: '', changefreq: 'weekly', lastmod: newest },
    { path: '/about', changefreq: 'monthly' },
    { path: '/essays', changefreq: 'monthly', lastmod: newest },
    { path: '/books', changefreq: 'monthly' },
    { path: '/projects', changefreq: 'monthly' },
    { path: '/stats', changefreq: 'yearly' },
  ];

  const urls = [
    ...staticRoutes.map((route) => ({
      loc: `${SITE_URL}${route.path}`,
      lastmod: route.lastmod || '',
      changefreq: route.changefreq,
    })),
    ...essays.map((essay) => ({
      loc: `${SITE_URL}/essays/${essay.id}`,
      lastmod: lastmod(essay.metadata.date),
      changefreq: 'yearly',
    })),
  ];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((entry) => [
      '<url>',
      `<loc>${escapeXml(entry.loc)}</loc>`,
      entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : '',
      `<changefreq>${entry.changefreq}</changefreq>`,
      '</url>',
    ].filter(Boolean).join('')),
    '</urlset>',
  ].join('');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
