// Pages, sounds and data that were already opened stay available offline.
// VERSION changes whenever a published file changes, so old sounds never mix with new timings.
const VERSION = 'ab49a9700ca0'
const SHELL = ["./","./data/book.json","./manifest.webmanifest","./assets/am-DqC4dGc1.js","./assets/az-tZdVvrss.js","./assets/bn-D3wqyRe1.js","./assets/bs-CY7pMWs2.js","./assets/de-B1PRwgZX.js","./assets/es-BzWGv4yd.js","./assets/fa-Dmq_luDX.js","./assets/fr-B2q6XWk1.js","./assets/ha-JLnw2wKX.js","./assets/hi-De8LplE8.js","./assets/id-C7e0zEXR.js","./assets/index-BXEFMOYl.css","./assets/index-BhuZOV2s.js","./assets/it-BjgLiHzo.js","./assets/kk-ChSiSy9Z.js","./assets/ku-DmvANlK6.js","./assets/ky-C2odYB29.js","./assets/ml-DBgEpFMJ.js","./assets/ms-B8sNupEN.js","./assets/nl-CHJW67Jd.js","./assets/ps-Cu3c64Zt.js","./assets/pt-DECGVLxG.js","./assets/readex-pro-arabic-wght-normal-DiwT_uOQ.woff2","./assets/readex-pro-latin-ext-wght-normal-CsYMu49W.woff2","./assets/readex-pro-latin-wght-normal--ekFhJJC.woff2","./assets/readex-pro-vietnamese-wght-normal-Do5Nl5oc.woff2","./assets/ru-CrGKl_Cf.js","./assets/so-WSteL4MA.js","./assets/sq-B2EPqrf4.js","./assets/sw-CZ9eXQSq.js","./assets/ta-CC6O_--6.js","./assets/tg-7dKjKDVq.js","./assets/tr-08mMS6-5.js","./assets/ur-M4B6iJmb.js","./assets/uz-BShH8Z8s.js","./assets/web-BgPVW-P9.js","./assets/zh-BzFkf3gt.js"]
const CACHE = `qaidah-${VERSION}`
const LASTING = /\/(pages|audio|icons|assets)\//

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  const clean = async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith('qaidah-') && key !== CACHE)
    await Promise.all(old.map((key) => caches.delete(key)))
    await self.clients.claim()
  }
  event.waitUntil(clean())
})

/** Storage full: the page still shows, it is just not kept. */
function keep(event, cache, response) {
  if (response.status !== 200) return
  // home page returned instead of a missing sound or page: never keep it
  if (LASTING.test(event.request.url) && response.headers.get('content-type')?.includes('text/html')) return
  event.waitUntil(cache.put(event.request, response.clone()).catch((error) => console.warn('Not cached for offline use', error)))
}

async function cacheFirst(event) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(event.request)
  if (hit) return hit
  const response = await fetch(event.request)
  keep(event, cache, response)
  return response
}

async function networkFirst(event) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(event.request)
    keep(event, cache, response)
    return response
  } catch (error) {
    const hit = await cache.match(event.request, { ignoreSearch: true })
    if (hit) return hit
    throw error
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || request.headers.has('range')) return
  if (new URL(request.url).origin !== self.location.origin) return
  event.respondWith(LASTING.test(request.url) ? cacheFirst(event) : networkFirst(event))
})
