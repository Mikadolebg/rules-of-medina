// Pages, sounds and data that were already opened stay available offline.
// VERSION changes whenever a published file changes, so old sounds never mix with new timings.
const VERSION = 'f8784379b731'
const SHELL = ["./","./data/book.json","./manifest.webmanifest","./assets/am-CFig9Df_.js","./assets/az-LlIsXyxh.js","./assets/bn-B7YFkzow.js","./assets/bs-vKF5VEkX.js","./assets/de-YLiXuGkA.js","./assets/es-PbswB1ka.js","./assets/fa-Chwmn3VJ.js","./assets/fr-ibFC3ZPy.js","./assets/ha-BLRw8-1u.js","./assets/hi-DjZ02C1x.js","./assets/id-Ab3LaRrJ.js","./assets/index-3XtBYm_i.js","./assets/index-BzFmHc1P.css","./assets/it-BhJc5hbH.js","./assets/kk-DZy4ROix.js","./assets/ku-C5drWysf.js","./assets/ky-BIyEoN7x.js","./assets/ml-Bgt9cKwm.js","./assets/ms-CWbTioQt.js","./assets/nl-BnHUzQem.js","./assets/ps-BVIwEGs0.js","./assets/pt-CK6Nm8J3.js","./assets/readex-pro-arabic-wght-normal-DiwT_uOQ.woff2","./assets/readex-pro-latin-ext-wght-normal-CsYMu49W.woff2","./assets/readex-pro-latin-wght-normal--ekFhJJC.woff2","./assets/readex-pro-vietnamese-wght-normal-Do5Nl5oc.woff2","./assets/ru-Da2VDr1u.js","./assets/so-DwxwMJto.js","./assets/sq-DgmFN40m.js","./assets/sw-C4TABbgg.js","./assets/ta-DA2imY_B.js","./assets/tg-Bz9eQR9v.js","./assets/tr-BBLnqikX.js","./assets/ur-Bk1yzE9g.js","./assets/uz-B3kdu59H.js","./assets/web-7fqBfFKg.js","./assets/zh-BJV6D7Jg.js"]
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
