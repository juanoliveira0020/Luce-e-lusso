// Entrega do cache e atualiza em segundo plano: imagens, modelos e fontes.
const CACHE = 'lel-assets-v1';

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || !/\/(images|models|fonts)\//.test(url.pathname)) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request).then((response) => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      });
      if (!cached) return network;
      event.waitUntil(network.catch(() => {}));
      return cached;
    }),
  );
});
