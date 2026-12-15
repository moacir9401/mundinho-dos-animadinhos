/* Service worker do Mundinho dos Animadinhos.
   Estratégia: navegação em rede-primeiro; arquivos estáticos em cache-primeiro
   com atualização em segundo plano. Assim o app abre offline após a primeira visita. */

const CACHE_NAME = 'mundinho-dos-animadinhos-v4'
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon-180.png',
  './icons/favicon.svg',
]

const scopeUrl = (path) => new URL(path, self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS.map(scopeUrl)))
      .catch(() => {
        /* se algum arquivo falhar, o app continua funcionando online */
      })
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  )
})

async function cacheResponse(request, response) {
  if (!response || !response.ok) return response
  const cache = await caches.open(CACHE_NAME)
  await cache.put(request, response.clone()).catch(() => {})
  return response
}

async function handleNavigation(request) {
  try {
    const response = await fetch(request)
    return cacheResponse(request, response)
  } catch {
    const cache = await caches.open(CACHE_NAME)
    return (
      (await cache.match(request, { ignoreVary: true })) ||
      (await cache.match(scopeUrl('./index.html'), { ignoreVary: true })) ||
      (await cache.match(scopeUrl('./'), { ignoreVary: true })) ||
      new Response(
        '<!doctype html><html lang="pt-BR"><body style="font-family:sans-serif;padding:24px;text-align:center"><h1>Mundinho dos Animadinhos</h1><p>Conecte-se à internet uma vez para guardar as brincadeiras neste aparelho.</p></body></html>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
      )
    )
  }
}

async function handleAsset(request) {
  const cache = await caches.open(CACHE_NAME)
  const cached = await cache.match(request, { ignoreVary: true })
  const network = fetch(request)
    .then((response) => cacheResponse(request, response))
    .catch(() => cached || Response.error())
  return cached || network
}

self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'CACHE_URLS' || !Array.isArray(data.urls)) return

  const urls = [...new Set(data.urls)]
    .filter((value) => typeof value === 'string')
    .map((value) => {
      try {
        return new URL(value, self.registration.scope)
      } catch {
        return null
      }
    })
    .filter((url) => url && url.origin === self.location.origin)
    .map((url) => url.href)

  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => Promise.allSettled(urls.map((url) => cache.add(url))))
      .catch(() => {
        /* se algum arquivo falhar, o app continua funcionando online */
      }),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
    return
  }

  event.respondWith(handleAsset(request))
})
