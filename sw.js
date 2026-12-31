const VERSION = 'v4';
const CACHE = 'mega-' + VERSION;
const APP_FILES = [
  'index.html',
  'infogr_fico_mega_sena.html',
  'explorador_de_sorteios_mega_sena.html',
  'infogr_fico_mega_da_virada.html',
  'explorador_mega_da_virada.html',
  'dados_mega_sena.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png'
];
const CDN_FILES = [
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;800&display=swap',
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;600;700;800&display=swap'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP_FILES);
    for (const url of CDN_FILES) {
      try {
        const res = await fetch(url, { mode: 'no-cors' });
        await cache.put(url, res);
      } catch (e) { /* segue sem esse recurso */ }
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request.url, { ignoreVary: true });
    if (cached) return cached;
    try {
      const res = await fetch(event.request);
      if (res && (res.ok || res.type === 'opaque')) cache.put(event.request, res.clone());
      return res;
    } catch (e) {
      return cache.match('index.html');
    }
  })());
});
