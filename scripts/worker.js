/* global files, build, self, caches */
const scope = self.registration.scope
const prefix = `android-mastery:${scope}:`
const cacheName = prefix + build
const assets = new Set(files.map(file => new URL(file, scope).href))
const index = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    try {
      await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })))
    } catch (error) {
      await caches.delete(cacheName)
      throw error
    }
  })())
})

self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const previous = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== cacheName)
    await Promise.all(previous.slice(0, -1).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const url = new URL(request.url)
  const isHome = request.mode === 'navigate' && (url.pathname === new URL(scope).pathname || url.pathname === new URL(index).pathname)
  if (!isHome && !assets.has(url.href)) {
    if (url.pathname.startsWith(new URL('assets/', scope).pathname)) {
      event.respondWith((async () => {
        for (const key of (await caches.keys()).filter(name => name.startsWith(prefix))) {
          const cached = await (await caches.open(key)).match(request)
          if (cached) return cached
        }
        return fetch(request)
      })())
    }
    return
  }
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    return (await cache.match(isHome ? index : request)) ?? fetch(request)
  })())
})
