export const SITE_ORIGIN = 'https://shelaunch.pages.dev';

export interface SitemapEntry {
  path: string;
  priority: string;
  changefreq: string;
}

export const PUBLIC_ROUTES: SitemapEntry[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/assessment', priority: '0.9', changefreq: 'weekly' },
  { path: '/funding', priority: '0.9', changefreq: 'weekly' },
  { path: '/schemes', priority: '0.9', changefreq: 'weekly' },
  { path: '/incubators', priority: '0.9', changefreq: 'weekly' },
  { path: '/mentor', priority: '0.9', changefreq: 'weekly' }
];

/** Render canonical and robots meta tags for a page route. */
export function seoHeadTags(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `
<link rel="canonical" href="${SITE_ORIGIN}${normalized}">
<meta name="robots" content="index, follow">`;
}

/** Resolve request origin, falling back to SITE_ORIGIN for local dev hosts. */
export function resolveSiteOrigin(requestUrl: string): string {
  const match = requestUrl.match(/^(https?:\/\/[^/]+)/i);
  if (!match) return SITE_ORIGIN;
  const origin = match[1];
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return SITE_ORIGIN;
  }
  return origin;
}

/** Generate XML sitemap string for all public application routes. */
export function buildSitemapXml(origin: string = SITE_ORIGIN): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const urls = PUBLIC_ROUTES.map(
    (entry) => `  <url>
    <loc>${cleanOrigin}${entry.path}</loc>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}
