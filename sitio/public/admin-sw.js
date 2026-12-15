// Service worker de Chollesla Admin. Vive en la raíz para poder registrarse con alcance «/admin» (sin barra final).
// Solo guarda la pantalla «sin conexión» y los iconos. Los datos privados nunca se guardan en caché.
const CACHE = "admin-v1";
const PREVIO = ["/control/sin-red", "/control/icono-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PREVIO)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("control-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  // Solo las páginas: si no hay red, se enseña la pantalla «sin conexión».
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => caches.match("/control/sin-red")));
});
