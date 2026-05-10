/* NutriCalc Service Worker — Cache-first for assets, network-first for pages */
const CACHE = 'nutrical-v1';
const PRECACHE = [
  '/', '/index.html', '/tdee-calculator.html', '/macro-calculator.html',
  '/bmi-calculator.html', '/calorie-deficit-calculator.html',
  '/water-intake-calculator.html', '/about.html', '/contact.html',
  '/privacy-policy.html', '/css/style.css', '/js/main.js', '/js/tdee.js',
  '/js/macro.js', '/js/bmi.js', '/js/deficit.js', '/js/water.js', '/favicon.svg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.destination === 'style' || e.request.destination === 'script' || e.request.destination === 'image') {
    e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => {
      const clone = r.clone();
      caches.open(CACHE).then(cache => cache.put(e.request, clone));
      return r;
    })));
    return;
  }
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => {
      const clone = r.clone();
      caches.open(CACHE).then(cache => cache.put(e.request, clone));
      return r;
    }).catch(() => caches.match(e.request)));
  }
});
