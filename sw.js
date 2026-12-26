// Réseau d'abord (les mises à jour arrivent tout de suite), copie locale hors ligne.
const CACHE = 'sable-v2';
const FICHIERS = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.filter(n => n.startsWith('sable-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || !url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(url, { cache: 'no-cache' }).then(r => {
      if (r.ok) {
        const copie = r.clone();
        caches.open(CACHE).then(c => c.put(url, copie));
      }
      return r;
    }).catch(() => caches.match(url, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
