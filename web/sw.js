/* Service worker: офлайн-оболочка + кэш последних загруженных служб. */
const VERSION = 'v2014-nav82';
const SHELL_CACHE = `bogosluzheniya-shell-${VERSION}`;
const DATA_CACHE = `bogosluzheniya-data-${VERSION}`;
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('bogosluzheniya-') && key !== SHELL_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Сеть может «висеть» (медленный мобильный интернет, captive portal).
// Без таймаута страница не открывается даже при наличии кэша.
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (err) => { clearTimeout(timer); reject(err); }
    );
  });
}

async function networkFirst(request, cacheName, timeoutMs = 8000) {
  const cache = await caches.open(cacheName);
  try {
    const response = await withTimeout(fetch(request), timeoutMs);
    if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
  return response;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // includes(), а не startsWith('/'): на GitHub Pages приложение живёт в
  // подпапке /<repo>/, и абсолютные пути в запросах начинаются с неё.
  if (url.pathname.includes('/azbyka/')) {
    // Тексты служб: свежая версия из сети, офлайн — последняя сохранённая.
    event.respondWith(networkFirst(req, DATA_CACHE));
    return;
  }

  if (url.pathname.includes('/radiovera/')) {
    // Аудио Радио Вера: всегда из сети (прокси), кэш — только как офлайн-запас.
    event.respondWith(networkFirst(req, DATA_CACHE));
    return;
  }

  if (url.pathname.includes('/assets/audio/')) {
    // Большие аудиофайлы: из кэша, чтобы не тратить трафик.
    event.respondWith(cacheFirst(req, SHELL_CACHE));
    return;
  }

  // Всё остальное — сеть в приоритете, кэш только как офлайн-запас.
  // Раньше здесь был cacheFirst, и ассеты с неизменными именами «залипали»
  // на старой версии даже после деплоя новой.
  // Для навигации таймаут короче: пользователь не должен ждать пустой экран.
  event.respondWith(networkFirst(req, SHELL_CACHE, req.mode === 'navigate' ? 5000 : 8000));
});
