/** Tienda del programa de afiliados de Vic. Desde el 11/12/2026, solo Amazon. */
export type IdTienda = "amazon";

export interface Tienda {
  id: IdTienda;
  nombre: string;
  /** Dominios propios de la tienda (sin «www.»); se aceptan subdominios. */
  dominios: string[];
  /** Descuento del código de Vic (0,05 = 5 %). */
  descuento: number;
  /** Código de descuento que se muestra al usuario, si lo hay. */
  codigo: string | null;
}

export const TIENDAS: Record<IdTienda, Tienda> = {
  amazon: { id: "amazon", nombre: "Amazon.es", dominios: ["amazon.es"], descuento: 0, codigo: null },
};

/** Acortadores que hay que resolver en el servidor antes de saber la tienda real. */
export const ACORTADORES = ["amzn.eu", "amzn.to", "a.co", "is.gd", "bit.ly", "tinyurl.com", "t.co"];

export function hostLimpio(url: URL): string {
  return url.hostname.toLowerCase().replace(/^www\./, "");
}

function coincideDominio(host: string, dominio: string): boolean {
  return host === dominio || host.endsWith(`.${dominio}`);
}

/** Tienda del programa de Vic a la que pertenece la URL, o null. */
export function tiendaDeUrl(url: URL): Tienda | null {
  const host = hostLimpio(url);
  return Object.values(TIENDAS).find((t) => t.dominios.some((d) => coincideDominio(host, d))) ?? null;
}

export function esAcortador(url: URL): boolean {
  const host = hostLimpio(url);
  return ACORTADORES.some((d) => coincideDominio(host, d));
}
