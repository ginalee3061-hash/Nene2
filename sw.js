const CACHE_VERSION = 'v4.12.13';
const CACHE_NAME = `nene-acoustic-deck-${CACHE_VERSION}`;
const AUDIO_CACHE = 'nene-acoustic-audio-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './shadowing.css',
  './shadowing.js',
  './longflow.css',
  './longflow.js',
  './summary.css',
  './summary.js',
  './manifest.json',
  './assets/sfx/type.mp3',
  './assets/sfx/write.mp3',
  './assets/sfx/cardopen.mp3',
  './assets/sfx/stickerpeel.mp3',
  './assets/sfx/stickerpress.mp3',
  './assets/sfx/wheelscroll.mp3',
  './icon.png',
  './assets/badges/badge.png',
  './assets/badges/badge_normal.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  // 仅清理旧版本壳层缓存，绝不触碰 AUDIO_CACHE、localStorage 或 IndexedDB
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('nene-acoustic-deck-') && key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1) 离线自然发音 MP3：独立永久缓存（发版也不清空，断网秒播）
  if (url.pathname.includes('/assets/audio/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  const isHtml = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

  // 2) HTML 采用网络优先，确保 GitHub Pages 发布新版本后尽快生效，离线回退缓存
  if (isHtml) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // 3) 其他静态资源采用缓存优先 + 后台静默更新
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});


self.addEventListener('push', (event) => {
  const data = event.data ? (event.data.json ? event.data.json() : { body: event.data.text() }) : {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'Nene Deck', {
      body: data.body || '你是不是忘了什么… 今天的小票还没打印呢。',
      icon: './icon.png',
      badge: './icon.png',
      tag: 'nene-daily-reminder',
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      if (list.length > 0) return list[0].focus();
      return self.clients.openWindow('./');
    })
  );
});