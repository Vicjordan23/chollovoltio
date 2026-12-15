// Envoltura del Worker de OpenNext (10/12/2026). OpenNext manda el HTML con `stale-while-revalidate` de 30 días:
// el navegador podía enseñar tras un despliegue un HTML antiguo que pide archivos que ya no existen (página en blanco).
// El HTML y los datos de navegación se revalidan siempre; los archivos de /_next/static siguen cacheados (nombre con hash).
import opennext from "./.open-next/worker.js";

// En el recuento propio, la red de la que llega la visita (para apartar centros de datos). Nunca la que mande el navegador.
function conRed(peticion) {
  if (!/^\/api\/(visita|clic\/)/.test(new URL(peticion.url).pathname)) return peticion;
  const cabeceras = new Headers(peticion.headers);
  cabeceras.set("x-red-asn", String(peticion.cf?.asn ?? ""));
  return new Request(peticion, { headers: cabeceras });
}

const sinCacheVieja = {
  async fetch(original, env, ctx) {
    const peticion = conRed(original);
    const res = await opennext.fetch(peticion, env, ctx);
    if (!/s-maxage|stale-while-revalidate/.test(res.headers.get("cache-control") ?? "")) return res;
    if (!/text\/(html|x-component)/.test(res.headers.get("content-type") ?? "")) return res;
    const cabeceras = new Headers(res.headers);
    cabeceras.set("cache-control", "public, max-age=0, must-revalidate");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: cabeceras });
  },
};

export default sinCacheVieja;
