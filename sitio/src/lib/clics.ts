import { cookieNoMedir } from "@/lib/no-medir";
import { MARCA_CESTA } from "@/lib/panel";
import { redDeServidores, ROBOTS, TIENDA_ROBOT } from "@/lib/robots";
import { insertarClic } from "@/lib/bd";

export function esRobot(userAgent: string | null): boolean {
  return !userAgent || ROBOTS.test(userAgent);
}

/**
 * Solo cuenta lo que envía una página de la propia web desde el navegador. Los robots que piden las direcciones
 * directamente (sin ejecutar la página) no mandan estas cabeceras.
 */
export function desdeLaWeb(request: Request): boolean {
  const sitio = request.headers.get("sec-fetch-site");
  if (sitio) return sitio === "same-origin";
  const origen = request.headers.get("origin");
  return !!origen && URL.canParse(origen) && new URL(origen).host === (request.headers.get("host") ?? new URL(request.url).host);
}

/**
 * Anota un clic en «Ir al chollo»: qué chollo y qué tienda. Ni IP ni identificadores de la persona.
 * Nunca falla hacia fuera: si la base no responde, el clic sigue su camino.
 */
export async function registrarClic(clic: { slug: string; tienda: string | null; titulo: string | null; cesta?: boolean }, cabeceras: Headers) {
  if (esRobot(cabeceras.get("user-agent")) || cookieNoMedir(cabeceras.get("cookie"))) return;
  const visita = clic.tienda === TIENDA_VISITA;
  let titulo = clic.cesta ? `${MARCA_CESTA}${clic.titulo ?? ""}` : clic.titulo;
  // Las visitas ya traen dispositivo y país; a los clics se les añaden aquí (sin identificar a nadie).
  if (!visita) titulo = `${(titulo ?? "").slice(0, 190)} ⟨${aparatoDe(cabeceras)}|${paisDe(cabeceras)}⟩`;
  try {
    await insertarClic({ slug: clic.slug, tienda: redDeServidores(cabeceras) ? TIENDA_ROBOT : clic.tienda, titulo: titulo?.slice(0, 200) ?? null });
  } catch {
    /* sin registro, pero la persona llega a la tienda */
  }
}

const aparatoDe = (cabeceras: Headers) => (/mobi|android|iphone|ipad/i.test(cabeceras.get("user-agent") ?? "") ? "m" : "o");
const paisDe = (cabeceras: Headers) => cabeceras.get("cf-ipcountry")?.match(/^[A-Z]{2}$/)?.[0] ?? "";

/** Marca de las filas que son páginas vistas (se guardan en la misma tabla que los clics). */
export const TIENDA_VISITA = "_visita";
/** Filas del filtro de modelo de la portada: se cuentan aparte, no son clics a la tienda. */
export const TIENDA_MODELO = "_modelo";

/** Anota una página vista: solo la ruta y si es la entrada a la web. Sin IP, cookies ni identificadores. */
export async function registrarVisita(ruta: string, origen: string | null, cabeceras: Headers) {
  // Dispositivo y país (lo pone Cloudflare): sirven para el recuento, no identifican a nadie.
  const datos = `${aparatoDe(cabeceras)}|${paisDe(cabeceras)}`;
  await registrarClic({ slug: ruta.slice(0, 200), tienda: TIENDA_VISITA, titulo: origen ? `entrada:${origen}|${datos}` : `pagina|${datos}` }, cabeceras);
}
