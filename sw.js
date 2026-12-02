// Menu worker. It only serves the menu's own files; every game has its own worker (dino/, wordlings/).
const CACHE = 'menu-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/menu.css',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];
const OWN = new Set(ASSETS.map((a) => new URL(a, self.location).pathname));

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

// Also removes the old Dino Mutant cache from when the whole app lived at the root.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => (k.startsWith('menu-') && k !== CACHE) || k.startsWith('dino-mutant-'))
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname;
  if (!OWN.has(path)) return;
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request))
  );
});
