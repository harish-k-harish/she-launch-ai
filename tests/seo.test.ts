import { describe, expect, it } from 'vitest'
import app from '../src/index'
import robotsTxt from '../public/robots.txt?raw'
import { PUBLIC_ROUTES, SITE_ORIGIN, buildSitemapXml } from '../src/lib/seo'

describe('SEO and crawler support', () => {
  it('provides a valid robots.txt in public/', () => {
    expect(robotsTxt).toContain('User-agent: *')
    expect(robotsTxt).toContain('Allow: /')
    expect(robotsTxt).toContain('Disallow: /api/')
    expect(robotsTxt).toContain('Sitemap: https://shelaunch.pages.dev/sitemap.xml')
  })

  it('builds a valid XML sitemap for all public routes', () => {
    const xml = buildSitemapXml()
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    for (const route of PUBLIC_ROUTES) {
      expect(xml).toContain(`<loc>${SITE_ORIGIN}${route.path}</loc>`)
    }
  })

  it('serves GET /sitemap.xml with XML content type', async () => {
    const res = await app.request('/sitemap.xml')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('application/xml')
    const body = await res.text()
    expect(body).toContain('/assessment')
    expect(body).toContain('/schemes')
    expect(body).toContain('/mentor')
  })

  it('includes canonical URLs and robots meta tag on every page', async () => {
    for (const route of PUBLIC_ROUTES) {
      const res = await app.request(route.path)
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${route.path}">`)
      expect(html).toContain('<meta name="robots" content="index, follow">')
    }
  })
})
