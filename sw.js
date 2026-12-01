/* cache-first, офлайн. Меняешь файлы — поднимай VERSION. */
const VERSION = 'fit-v1-158';
// v152: прекэш только ядра (26 файлов) — 180 фото tech/*.jpg кэшируются лениво при первом открытии, иначе iOS Safari ронял addAll по таймауту и обновление не прилетало
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'program.js', 'technique.js', 'chat.js', 'backup.js', 'body.js', 'ui16.js', 'ui17.js', 'home.js', 'ach.js', 'food12.js', 'theme.js', 'weight9.js', 'coach.js', 'food.js', 'food_ru.json', 'vendor/barcode.js', 'vendor/barlow-condensed-800i.woff2', 'vendor/zxing_reader.wasm', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// v111: addAll с cache:'reload' — только с сервера, мимо HTTP-кэша
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // API Groq мимо кэша
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res && res.ok && new URL(e.request.url).pathname.includes('/tech/')) {
      const cp = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)).catch(() => {});
    }
    return res;
  })));
});
