const CACHE='gymsis-v24.21-icons-and-splash';
const ASSETS=[
  './?v=24.21',
  './index.html?v=24.21',
  './manifest.webmanifest?v=24.21',
  './favicon-32.png?v=24.21',
  './icon-192.png?v=24.21',
  './icon-512.png?v=24.21',
  './apple-touch-icon.png?v=24.21',
  './gymsibs-splash.jfif?v=24.21'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE && (key.startsWith('gymsis-') || key.startsWith('gymsibs-')))
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request=event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;

  // Always ask the server first for page navigations so a broken/old HTML
  // document cannot remain pinned in the browser's offline cache.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy=response.clone();
            caches.open(CACHE).then(cache => cache.put(request,copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy=response.clone();
          caches.open(CACHE).then(cache => cache.put(request,copy));
        }
        return response;
      });
    })
  );
});

self.addEventListener('message', event => {
  if (event.data?.type === 'NOTIFY') {
    self.registration.showNotification(event.data.title || 'GymSis', {
      body: event.data.body || '',
      tag: event.data.tag || 'gymsis',
      icon: './icon-192.png'
    });
  }
});
