// Pages, sounds and data that were already opened stay available offline.
// VERSION changes whenever a published file changes, so old sounds never mix with new timings.
const VERSION = 'a237be80cbe3'
const SHELL = ["./","./data/book.json","./manifest.webmanifest","./assets/am-DklHL93n.js","./assets/az-CjKXo3Xm.js","./assets/bn-LWNeh2ig.js","./assets/bs-BpCCL3LD.js","./assets/de-6j_cFd1n.js","./assets/es-D7yVBg_U.js","./assets/fa-D27L9iA9.js","./assets/fr-BsXZHBCF.js","./assets/ha-2TiAWf0x.js","./assets/hi-DaNtMYa0.js","./assets/id-DIr8pEeJ.js","./assets/index-BXEFMOYl.css","./assets/index-BbRWzO61.js","./assets/it-CBjyqLCh.js","./assets/kk-DNaY_dA4.js","./assets/ku-sE5vOzzz.js","./assets/ky-CYnqg02P.js","./assets/ml-OaDEmsOk.js","./assets/ms-Bz092SJM.js","./assets/nl-BfdlYnRP.js","./assets/ps-ajziPtLW.js","./assets/pt-B6LsrwF0.js","./assets/readex-pro-arabic-wght-normal-DiwT_uOQ.woff2","./assets/readex-pro-latin-ext-wght-normal-CsYMu49W.woff2","./assets/readex-pro-latin-wght-normal--ekFhJJC.woff2","./assets/readex-pro-vietnamese-wght-normal-Do5Nl5oc.woff2","./assets/ru-uuqxB6yo.js","./assets/so-C9s4lIhx.js","./assets/sq-zo7IrruD.js","./assets/sw-BY0Kz328.js","./assets/ta-DAq-m5lG.js","./assets/tg-COoh9TGG.js","./assets/tr-DvOjqVSx.js","./assets/ur-DVVM6Q0R.js","./assets/uz-CHmX-snN.js","./assets/web-SFZXlDse.js","./assets/zh-DkcAfJpy.js"]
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
