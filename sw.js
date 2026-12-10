// BedoMaxSchedario - service worker: tiene la pagina pronta sulla postazione (i dati restano sempre nel cloud).
// Cambiare VERSIONE a ogni pubblicazione: le postazioni scaricano la nuova app al primo collegamento.
const VERSIONE = 'bmschedario-0.3.3';
const FILE = ['./', './index.html', './manifest.json', './zxing-reader.js', './zxing_reader.wasm',
              './icona-192.png', './icona-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bmschedario-') && k !== VERSIONE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;   // cloud: mai in cache
  // pagina: prima la rete (per prendere gli aggiornamenti), se non c'e' linea quella salvata
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, {cache: 'no-store'}).then(r => { const c = r.clone(); caches.open(VERSIONE).then(k => k.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
