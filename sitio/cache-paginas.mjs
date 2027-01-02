// Copia en el centro de datos de Cloudflare de las páginas ya generadas (27/12/2026).
// Cada visita gastaba CPU en OpenNext y el plan gratis corta a los 10 ms (error 1102, 503 para la visita o para Google).
// La copia va atada a la versión desplegada: con cada despliegue se empieza de cero y nunca sale HTML antiguo.
// Solo entran páginas fijas (`x-nextjs-prerender`), que son iguales para todos y no cambian con los parámetros.
const DURA = 86400;

// Listas públicas que salen de la base de datos, iguales para todos: una hora de copia (02/01/2027).
const LISTAS = new Set(["/api/populares", "/api/destacado"]);
const DURA_LISTA = 3600;

// Robots que buscan fallos de WordPress, PHP o archivos con claves: aquí no hay nada de eso, se contesta sin gastar CPU.
const SONDEO = /\.(php\d?|aspx?|jsp|cgi|env|sql|bak|ini|ya?ml|sh)(\/|$)|^\/(wp-|wordpress|xmlrpc|phpmyadmin|vendor\/|\.(?!well-known))/i;
export function respuestaSondeo(peticion) {
  return SONDEO.test(new URL(peticion.url).pathname) ? new Response("No existe", { status: 404, headers: { "cache-control": "public, max-age=86400" } }) : null;
}

function clave(peticion, version) {
  if (peticion.method !== "GET" || !version) return null;
  const url = new URL(peticion.url);
  // La navegación interna de Next pide datos, no HTML, a la misma dirección.
  if (url.searchParams.has("_rsc") || peticion.headers.has("rsc") || peticion.headers.has("next-router-prefetch")) return null;
  if (LISTAS.has(url.pathname)) return new Request(`${url.origin}${url.pathname}?v=${encodeURIComponent(version)}`);
  if (/^\/(api|admin|_next|cdn-cgi)(\/|$)/.test(url.pathname)) return null;
  if ((peticion.headers.get("cookie") ?? "").includes("__prerender_bypass")) return null;
  return new Request(`${url.origin}${url.pathname}?v=${encodeURIComponent(version)}`);
}

export async function conCopia(peticion, version, ctx, responder, cache = globalThis.caches?.default) {
  const k = cache ? clave(peticion, version) : null;
  if (!k) return responder();
  try {
    const copia = await cache.match(k);
    if (copia) {
      const cabeceras = new Headers(copia.headers);
      cabeceras.set("cache-control", LISTAS.has(new URL(k.url).pathname) ? `public, max-age=${DURA_LISTA}` : "public, max-age=0, must-revalidate");
      cabeceras.set("vary", cabeceras.get("x-vary") ?? "RSC");
      cabeceras.delete("x-vary");
      cabeceras.set("x-copia", "si");
      return new Response(copia.body, { status: 200, headers: cabeceras });
    }
  } catch {
    // Sin copia se responde como siempre.
  }
  const res = await responder();
  if (LISTAS.has(new URL(k.url).pathname)) {
    if (res.status !== 200) return res;
    const texto = await res.text();
    const cabeceras = new Headers(res.headers);
    cabeceras.set("cache-control", `public, max-age=${DURA_LISTA}`);
    // Una lista vacía es casi siempre la base de datos sin contestar: no se guarda.
    if (!texto.includes("[]")) ctx.waitUntil(cache.put(k, new Response(texto, { status: 200, headers: cabeceras })).catch(() => {}));
    else cabeceras.set("cache-control", "no-store");
    return new Response(texto, { status: 200, headers: cabeceras });
  }
  const fija = res.status === 200 && res.headers.get("x-nextjs-prerender") === "1"
    && /text\/html/.test(res.headers.get("content-type") ?? "") && !res.headers.has("set-cookie");
  if (fija) {
    const guardar = res.clone();
    const cabeceras = new Headers(guardar.headers);
    cabeceras.set("x-vary", cabeceras.get("vary") ?? "RSC");
    cabeceras.delete("vary");
    cabeceras.set("cache-control", `public, max-age=${DURA}`);
    ctx.waitUntil(cache.put(k, new Response(guardar.body, { status: 200, headers: cabeceras })).catch(() => {}));
  }
  return res;
}
