/** Cómo se reconoce lo que no es una persona: por el navegador, por la red desde la que llega y por las ráfagas de clics. */

/** Filas de `clics_ir` que se guardan aparte: no cuentan en ninguna cifra, pero se pueden revisar. */
export const TIENDA_ROBOT = "_robot";

/** Robots y vistas previas que se presentan como tales. */
export const ROBOTS =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|externalagent|externalfetcher|facebookcatalog|google-inspectiontool|googleother|mediapartners|whatsapp|telegram|headless|phantomjs|puppeteer|playwright|curl|wget|python|go-http|monitor/i;

/**
 * Redes de centros de datos (número de sistema autónomo): quien navega desde ellas casi nunca es una persona.
 * No se incluyen Cloudflare, Akamai ni Fastly: por ahí sale el «retransmisor privado» de los iPhone.
 */
const CENTROS_DE_DATOS = new Set([
  32934, 63293, // Meta (revisión de enlaces de Facebook e Instagram)
  16509, 14618, 8987, // Amazon AWS
  15169, 396982, // Google
  8075, // Microsoft Azure
  14061, 16276, 24940, 213230, 63949, 20473, 31898, 45102, 37963, 132203, 45090, 9009, 51167, 60781, 16265, 28753, 12876,
]);

/** Cabecera que pone el Worker con la red de la petición (ver `worker.mjs`). */
export const CABECERA_RED = "x-red-asn";

export const redDeServidores = (cabeceras: Headers) => CENTROS_DE_DATOS.has(Number(cabeceras.get(CABECERA_RED)));

/** Nadie pulsa seis productos distintos con menos de 4 segundos entre uno y otro. */
const HUECO_MS = 4000;
const DISTINTOS = 6;

/** Clics que forman ráfaga (un programa recorriendo la web). Devuelve las filas marcadas. */
export function rafagas<T extends { creado: string; slug: string }>(clics: T[]): Set<T> {
  const orden = [...clics].sort((a, b) => Date.parse(a.creado) - Date.parse(b.creado));
  const malas = new Set<T>();
  let grupo: T[] = [];
  const cerrar = () => {
    if (new Set(grupo.map((c) => c.slug)).size >= DISTINTOS) for (const c of grupo) malas.add(c);
    grupo = [];
  };
  for (const c of orden) {
    if (grupo.length && Date.parse(c.creado) - Date.parse(grupo[grupo.length - 1]!.creado) > HUECO_MS) cerrar();
    grupo.push(c);
  }
  cerrar();
  return malas;
}

/**
 * Antes del filtro por red (12/12/2026) se colaron las revisiones de enlaces de Meta: llegaban «desde Facebook»
 * solo desde Estados Unidos y Suecia, donde Meta tiene sus centros de datos, y veían una sola página.
 */
const DESDE_FILTRO_RED = Date.parse("2026-12-12T20:00:00Z");

export const esRevisionDeMeta = (f: { creado: string; titulo: string | null }) =>
  Date.parse(f.creado) < DESDE_FILTRO_RED && /^entrada:(facebook|fb|instagram|ig)[^|]*\|[mo]\|(US|SE)$/.test(f.titulo ?? "");

/** Quita de una lista de clics los que llegaron en ráfaga. */
export function sinRafagas<T extends { creado: string; slug: string }>(clics: T[]): T[] {
  const malas = rafagas(clics);
  return clics.filter((c) => !malas.has(c));
}
