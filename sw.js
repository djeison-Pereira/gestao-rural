// Service worker: deixa o app abrir sem internet.
// Estratégia "stale-while-revalidate": responde com o que está em cache (rápido, funciona
// offline) e busca a versão nova em segundo plano para a próxima abertura.
const CACHE = 'sitio-v9';
const ARQUIVOS = [
  './',
  'index.html',
  'app.js',
  'style.css',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const chave = req.mode === 'navigate' ? 'index.html' : req;
      const emCache = await cache.match(chave, { ignoreSearch: true });
      const daRede = fetch(req)
        .then((resp) => {
          if (resp.ok) cache.put(chave, resp.clone());
          return resp;
        })
        .catch(() => emCache);
      return emCache || daRede;
    })
  );
});
