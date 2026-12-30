import { esAcortador, tiendaDeUrl, type IdTienda } from "./tiendas";

/** Datos de afiliado de Vic. No son secretos: van en todos los enlaces públicos. */
export const AFILIADO = {
  // 30/12/2026: una sola etiqueta para la web, Telegram y redes (chollovoltioweb-21; antes Telegram llevaba chollovoltiotg-21,
  // en publicar.py; chollovoltio-21 queda para la búsqueda del catálogo). comprobar_tags.py vigila las tres.
  amazonTag: "chollovoltioweb-21",
} as const;

export const AVISO_AMAZON =
  "En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos.";
export const AVISO_GENERAL = "Enlace de afiliado: Chollo Voltio puede ganar una comisión si compras, sin coste extra para ti.";

/**
 * Parámetros de afiliado o seguimiento de terceros que se quitan siempre,
 * para que nunca quede el afiliado de otra persona en un chollo.
 */
const PARAMETROS_AJENOS = [
  "tag", "ascsubtag", "linkcode", "linkid", "camp", "creative", "creativeasin",
  "ref", "ref_", "aff", "affid", "aff_id", "affiliate", "affiliate_id",
  "bg_ref", "ghref", "discount", "sca_ref", "irclickid", "clickid", "gclid", "fbclid",
];

export type ResultadoEnlace =
  | { estado: "ok"; url: string; tienda: IdTienda | null }
  | { estado: "resolver"; motivo: "acortador" }
  | { estado: "invalido"; motivo: string };

function limpiarParametros(url: URL): void {
  for (const clave of [...url.searchParams.keys()]) {
    const c = clave.toLowerCase();
    if (PARAMETROS_AJENOS.includes(c) || c.startsWith("utm_")) url.searchParams.delete(clave);
  }
  url.hash = "";
}

const ASIN = /\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=[/?]|$)/i;

function enlaceAmazon(url: URL): string {
  const asin = url.pathname.match(ASIN)?.[1];
  if (asin) return `https://www.amazon.es/dp/${asin.toUpperCase()}?tag=${AFILIADO.amazonTag}`;
  limpiarParametros(url);
  url.searchParams.set("tag", AFILIADO.amazonTag);
  return url.toString();
}

/**
 * Convierte el enlace que pega un usuario en el enlace que se publica:
 * - tienda del programa de Vic → enlace con el afiliado de Vic (y sin afiliados ajenos);
 * - otra tienda → enlace limpio, sin afiliados ni seguimiento de terceros;
 * - acortador → hay que resolverlo en el servidor antes (no se publica tal cual).
 */
export function aplicarAfiliado(enlace: string): ResultadoEnlace {
  let url: URL;
  try {
    url = new URL(enlace.trim());
  } catch {
    return { estado: "invalido", motivo: "No es una URL válida" };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { estado: "invalido", motivo: "Solo se admiten enlaces web" };
  if (url.username || url.password) return { estado: "invalido", motivo: "La URL no puede llevar credenciales" };

  if (esAcortador(url)) return { estado: "resolver", motivo: "acortador" };

  const tienda = tiendaDeUrl(url);
  if (tienda) return { estado: "ok", url: enlaceAmazon(url), tienda: tienda.id };

  url.protocol = "https:";
  limpiarParametros(url);
  return { estado: "ok", url: url.toString(), tienda: null };
}

/** Aviso que la plataforma muestra en cada chollo (el usuario no lo puede quitar). */
export function avisoAfiliado(tienda: IdTienda | null): string | null {
  if (tienda === "amazon") return AVISO_AMAZON;
  if (tienda) return AVISO_GENERAL;
  return null;
}
