// Permite abrir la app sin conexión (en el campo). Primero red; si falla, la última copia buena.
const C = 'amedida-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch:true }).then(r => r || caches.match('./'))));
});
