import { describe, expect, it } from 'vitest'
import app from '../src/index'
import manifestRaw from '../public/manifest.webmanifest?raw'
import swContent from '../public/sw.js?raw'

describe('PWA manifest and offline readiness', () => {
  it('provides a valid manifest.webmanifest in public/', () => {
    const manifest = JSON.parse(manifestRaw) as {
      name: string
      short_name: string
      start_url: string
      display: string
      icons: Array<{ src: string }>
      shortcuts: Array<{ url: string }>
    }

    expect(manifest.short_name).toBe('SheLaunch AI')
    expect(manifest.start_url).toBe('/')
    expect(manifest.display).toBe('standalone')
    expect(manifest.icons.length).toBeGreaterThan(0)
    expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(4)
  })

  it('provides a service worker script in public/sw.js', () => {
    expect(swContent).toContain("addEventListener('install'")
    expect(swContent).toContain("addEventListener('activate'")
    expect(swContent).toContain("addEventListener('fetch'")
    expect(swContent).toContain('/manifest.webmanifest')
  })

  it('embeds PWA manifest link and service worker registration on pages', async () => {
    for (const route of ['/', '/assessment', '/funding', '/schemes', '/incubators', '/mentor']) {
      const res = await app.request(route)
      expect(res.status).toBe(200)
      const html = await res.text()
      expect(html).toContain('/manifest.webmanifest')
      expect(html).toContain("navigator.serviceWorker.register('/sw.js')")
    }
  })
})
