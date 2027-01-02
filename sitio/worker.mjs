// Envoltura del Worker de OpenNext (10/12/2026). OpenNext manda el HTML con `stale-while-revalidate` de 30 días:
// el navegador podía enseñar tras un despliegue un HTML antiguo que pide archivos que ya no existen (página en blanco).
// El HTML y los datos de navegación se revalidan siempre; los archivos de /_next/static siguen cacheados (nombre con hash).
import opennext from "./.open-next/worker.js";
import { conCopia, respuestaSondeo } from "./cache-paginas.mjs";
import { canalPinterest } from "./pinterest.mjs";

// En el recuento propio, la red de la que llega la visita (para apartar centros de datos). Nunca la que mande el navegador.
function conRed(peticion) {
  if (!/^\/api\/(visita|clic\/)/.test(new URL(peticion.url).pathname)) return peticion;
  const cabeceras = new Headers(peticion.headers);
  cabeceras.set("x-red-asn", String(peticion.cf?.asn ?? ""));
  return new Request(peticion, { headers: cabeceras });
}

// Una sola dirección por página (22/12/2026): http y www van con 301 a https sin www, con la misma ruta y parámetros.
function direccionUnica(peticion) {
  if (peticion.method !== "GET" && peticion.method !== "HEAD") return null;
  const url = new URL(peticion.url);
  if (!url.hostname.endsWith("chollovoltio.es")) return null;
  const visitante = JSON.parse(peticion.headers.get("cf-visitor") ?? "{}").scheme;
  if (!url.hostname.startsWith("www.") && url.protocol !== "http:" && visitante !== "http") return null;
  url.hostname = "chollovoltio.es";
  url.protocol = "https:";
  url.port = "";
  return Response.redirect(url.href, 301);
}

const sinCacheVieja = {
  async fetch(original, env, ctx) {
    const unica = direccionUnica(original);
    if (unica) return unica;
    const sondeo = respuestaSondeo(original);
    if (sondeo) return sondeo;
    const canal = await canalPinterest(original);
    if (canal) return canal;
    const peticion = conRed(original);
    const res = await conCopia(peticion, env.VERSION?.id, ctx, () => opennext.fetch(peticion, env, ctx));
    if (!/s-maxage|stale-while-revalidate/.test(res.headers.get("cache-control") ?? "")) return res;
    if (!/text\/(html|x-component)/.test(res.headers.get("content-type") ?? "")) return res;
    const cabeceras = new Headers(res.headers);
    cabeceras.set("cache-control", "public, max-age=0, must-revalidate");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: cabeceras });
  },
};

export default sinCacheVieja;
