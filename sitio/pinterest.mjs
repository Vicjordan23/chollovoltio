// Canales RSS de los tableros de Pinterest (30/12/2026). Los prepara cada día pines.py y los deja en la rama «pines» de chollovoltio en GitHub;
// Pinterest solo lee canales de la web reclamada, así que se sirven desde aquí sin pasar por OpenNext (gasta muy poca CPU).
const RAMA = "https://raw.githubusercontent.com/Vicjordan23/chollovoltio/pines/";

export async function canalPinterest(peticion, pedir = fetch) {
  const tablero = new URL(peticion.url).pathname.match(/^\/pinterest\/(coches|comparativas|carga|problemas|consejos)\.xml$/)?.[1];
  if (!tablero || (peticion.method !== "GET" && peticion.method !== "HEAD")) return null;
  const res = await pedir(`${RAMA}${tablero}.xml?web`, { cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 1800, "300-599": 0 } } });
  if (!res.ok) return new Response("Canal no disponible ahora", { status: 503, headers: { "retry-after": "3600" } });
  return new Response(res.body, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=1800", "x-robots-tag": "noindex" },
  });
}
