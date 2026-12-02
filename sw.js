// Menu worker. It serves the menu's own files; every game has its own worker (dino/, wordlings/, brick-lab/).
// The parent screen also loads a few summary scripts from the games' folders: those are fetched network-first
// and kept here as an offline copy, so they never go stale.
const CACHE = 'menu-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/menu.css',
  './js/parent.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];
const OWN = new Set(ASSETS.map((a) => new URL(a, self.location).pathname));
const BORROWED = ['dino/js/puzzles.js', 'dino/js/puzzles-math.js', 'dino/js/puzzles-he.js', 'dino/js/stats.js', 'brick-lab/js/stats-view.js']
  .map((a) => new URL(a, self.location).pathname);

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

function networkFirst(request) {
  return fetch(request)
    .then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(request, copy));
      }
      return res;
    })
    .catch(() => caches.open(CACHE).then((c) => c.match(request, { ignoreSearch: true })).then((hit) => hit || Response.error()));
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const path = new URL(e.request.url).pathname;
  if (BORROWED.includes(path)) {
    e.respondWith(networkFirst(e.request));
    return;
  }
  if (!OWN.has(path)) return;
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request))
  );
});
