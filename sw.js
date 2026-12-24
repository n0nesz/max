// Offline működés: a mentett változat azonnal indul, a friss a háttérben töltődik le,
// és a következő megnyitáskor jelenik meg.
const CACHE = 'max-webapp'
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== location.origin) return
  const key = event.request.mode === 'navigate' ? './' : event.request
  const refresh = fetch(url.href, { cache: 'no-cache' }).then(async response => {
    if (response.ok && !response.redirected) {
      const cache = await caches.open(CACHE)
      await cache.put(key, response.clone())
    }
    return response
  })
  event.waitUntil(refresh.catch(() => {}))
  event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).then(saved => saved || refresh))
})
