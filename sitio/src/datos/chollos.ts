import { modelosDe, precioFinal, porcentajeAhorro, type IdCategoria, type IdModelo, type IdTienda, type IdVersion } from "@/core";
import bajadas from "./bajadas.json";
import stockAmazon from "./stock.json";
import ofertasAmazon from "./ofertas.json";
import datos from "./oficiales.json";

/** Chollo oficial importado del catálogo de Vic (scripts/importar-catalogo.mjs). */
export interface CholloOficial {
  id: string;
  slug: string;
  tienda: IdTienda;
  categoria: IdCategoria;
  titulo: string;
  descripcion: string;
  modelos: string;
  enlace: string;
  foto: string;
  /** Precio en tienda en céntimos, antes del código de descuento. */
  precioTienda: number;
  /** El precio es «desde» (varía según la variante). */
  desde: boolean;
  /** Fecha del precio, ISO (aaaa-mm-dd). */
  fecha: string;
  /** Hora de Madrid a la que se consultó el precio (H:MM), si se sabe. */
  hora?: string;
  /** Enlace de afiliado propio (si no, se construye con el tag). */
  enlaceAfiliado?: string;
  /** Tipo de comparativa y ventajas que anuncia el vendedor (11/12/2026). */
  tipo?: string;
  puntos?: string[];
  /** Título completo de Amazon (el corto se usa en tarjetas y enlaces). */
  tituloCompleto?: string;
  /** Todas las fotos del producto en Amazon. */
  fotos?: string[];
}

export const POR_PAGINA = 24;

// Barajado estable (misma semilla que el agente de Telegram) para que el orden no cambie entre builds.
function aleatorio(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function barajar<T>(lista: T[], semilla: number): T[] {
  const r = aleatorio(semilla);
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}

const TODOS = datos as unknown as CholloOficial[];

/** Fecha de la revisión de precios más reciente del catálogo (aaaa-mm-dd). */
export const ULTIMA_REVISION = TODOS.reduce((max, c) => (c.fecha > max ? c.fecha : max), "");

/** Un producto que lleva más de 10 días sin precio nuevo (agotado o retirado) deja de mostrarse. Se mide contra la última revisión del catálogo, así que si la actualización se parase no se vaciaría la web. */
const DIAS_CADUCIDAD = 10;
const LIMITE = ULTIMA_REVISION ? new Date(Date.parse(ULTIMA_REVISION) - DIAS_CADUCIDAD * 86_400_000).toISOString().slice(0, 10) : "";

export const CHOLLOS: CholloOficial[] = barajar(TODOS.filter((c) => c.fecha >= LIMITE), 2026);

const PORSLUG = new Map(CHOLLOS.map((c) => [c.slug, c]));

export function cholloPorSlug(slug: string): CholloOficial | undefined {
  return PORSLUG.get(slug);
}

export function chollosDeTienda(tienda: IdTienda): CholloOficial[] {
  return CHOLLOS.filter((c) => c.tienda === tienda);
}

export function chollosDeCategoria(categoria: IdCategoria): CholloOficial[] {
  return CHOLLOS.filter((c) => c.categoria === categoria);
}

const MODELOS_DE = new Map(CHOLLOS.map((c) => [c.slug, modelosDe(c.modelos)]));

/** Chollos compatibles con un modelo (incluye los universales, como los cables Tipo 2). */
export function chollosDeModelo(modelo: IdModelo, lista: CholloOficial[] = CHOLLOS): CholloOficial[] {
  return lista.filter((c) => MODELOS_DE.get(c.slug)?.includes(modelo));
}

/** En Chollo Voltio la «versión» es el propio modelo: compatibles con él, universales incluidos. */
export function chollosDeVersion(version: IdVersion, lista: CholloOficial[] = CHOLLOS): CholloOficial[] {
  return chollosDeModelo(version, lista);
}

/** Solo los que van a medida de un modelo (sin los universales). */
export function chollosSoloDeModelo(modelo: IdModelo, lista: CholloOficial[] = CHOLLOS): CholloOficial[] {
  return lista.filter((c) => c.modelos && MODELOS_DE.get(c.slug)?.includes(modelo));
}

export const ORDENES = [
  { id: "destacados", nombre: "Destacados" },
  { id: "descuento", nombre: "Más descuento" },
  { id: "barato", nombre: "Más baratos" },
  { id: "caro", nombre: "Más caros" },
  { id: "recientes", nombre: "Precio más reciente" },
] as const;
export type IdOrden = (typeof ORDENES)[number]["id"];

const BAJADAS = bajadas as Record<string, { antes: number; fecha: string }>;

/** Rebaja que muestra Amazon: precio de referencia que da su API (savingBasis) y fecha de la revisión. Nunca un historial propio. */
export function bajadaDe(c: CholloOficial): { antes: number; fecha: string } | undefined {
  const b = BAJADAS[c.id];
  return b && b.antes > c.precioTienda ? b : undefined;
}

/** Productos rebajados en Amazon: primero los de mayor rebaja en proporción. */
export const CHOLLOS_BAJADOS: CholloOficial[] = CHOLLOS.filter((c) => bajadaDe(c)).sort(
  (a, b) => (bajadaDe(b)!.antes - b.precioTienda) / bajadaDe(b)!.antes - (bajadaDe(a)!.antes - a.precioTienda) / bajadaDe(a)!.antes,
);

export interface Urgencia {
  /** Amazon avisa de pocas unidades (con su propio mensaje, si lo da). */
  pocas: boolean;
  mensaje?: string;
  /** Oferta flash de Amazon y, si la API la da, la hora en que termina (ISO). */
  flash: boolean;
  fin?: string;
}

const STOCK = stockAmazon as { f: string; items: Record<string, { t?: string; m?: string; deal?: Record<string, unknown> }> };

/**
 * Avisos de urgencia REALES (08/12/2026): solo lo que dice la API de Amazon en la última revisión de precios
 * (pocas unidades u oferta flash). Si el dato es de otro día que el catálogo, no se enseña nada.
 */
export function urgenciaDe(c: CholloOficial): Urgencia | undefined {
  if (c.tienda !== "amazon" || !STOCK.f || STOCK.f < c.fecha) return undefined;
  const i = STOCK.items[c.id];
  if (!i) return undefined;
  const pocas = i.t === "IN_STOCK_SCARCE" || /quedan|left in stock|pocas unidades/i.test(i.m ?? "");
  const fin = typeof i.deal?.endTime === "string" ? i.deal.endTime : undefined;
  const flash = Boolean(i.deal) && (!fin || Date.parse(fin) > Date.parse(STOCK.f));
  if (!pocas && !flash) return undefined;
  return { pocas, mensaje: pocas && i.m ? i.m : undefined, flash, fin };
}

export const finalDe = (c: CholloOficial) => precioFinal(c.precioTienda, c.tienda);
const OFERTAS = ofertasAmazon as { f: string; items: { asin: string; ahora: number; antes: number; pct: number }[] };
const OFERTA_DE = new Map(OFERTAS.items.map((o) => [o.asin, o]));
/** La rebaja de una revisión cuenta como descuento durante una semana. */
const DIAS_REBAJA = 7;

/**
 * Descuento real en Amazon: la oferta de hoy (precio anterior o PVPR) o, si no hay, la rebaja de la última revisión.
 * Con el código de tienda ya no hay descuento (Amazon no tiene), así que sin esto todo salía a 0 %.
 */
export function rebajaDe(c: CholloOficial): { antes: number; pct: number } | undefined {
  const o = OFERTA_DE.get(c.id);
  if (o && OFERTAS.f >= ULTIMA_REVISION && o.ahora === c.precioTienda && o.antes > o.ahora) return { antes: o.antes, pct: o.pct };
  const b = bajadaDe(c);
  if (!b || Date.parse(ULTIMA_REVISION) - Date.parse(b.fecha) > DIAS_REBAJA * 86_400_000) return undefined;
  const pct = porcentajeAhorro(c.precioTienda, b.antes);
  return pct > 0 ? { antes: b.antes, pct } : undefined;
}

export const ahorroDe = (c: CholloOficial) => porcentajeAhorro(finalDe(c), c.precioTienda) || (rebajaDe(c)?.pct ?? 0);

/** Ordena sin mutar; «destacados» es el orden mezclado de la portada. Empates: orden de la portada. */
export function ordenar(lista: CholloOficial[], orden: IdOrden): CholloOficial[] {
  const copia = [...lista];
  if (orden === "descuento") return copia.sort((a, b) => ahorroDe(b) - ahorroDe(a));
  if (orden === "barato") return copia.sort((a, b) => finalDe(a) - finalDe(b));
  if (orden === "caro") return copia.sort((a, b) => finalDe(b) - finalDe(a));
  if (orden === "recientes") return copia.sort((a, b) => b.fecha.localeCompare(a.fecha));
  return copia;
}

export function totalPaginas(lista: unknown[]): number {
  return Math.max(1, Math.ceil(lista.length / POR_PAGINA));
}

export function pagina<T>(lista: T[], n: number): T[] {
  return lista.slice((n - 1) * POR_PAGINA, n * POR_PAGINA);
}

/** «2026-11-16» → «16/11/2026». */
export function formatoFecha(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/** Sello de fecha y hora que pide Amazon junto a los precios (licencia 2.i): «23/12/2026 a las 9:10». */
export function formatoRevision(fecha: string, hora?: string): string {
  return hora ? `${formatoFecha(fecha)} a las ${hora}` : formatoFecha(fecha);
}

/** Sello de la última consulta de precios, para las listas. */
export const TEXTO_REVISION = formatoRevision(ULTIMA_REVISION, TODOS.find((c) => c.fecha === ULTIMA_REVISION && c.hora)?.hora);

/** Precio máximo (€) y descuento mínimo (%). Lo que no viene informado no filtra. */
export function filtrarExtra(lista: CholloOficial[], f: { max?: number; dto?: number }): CholloOficial[] {
  return lista.filter((c) => !(f.max && finalDe(c) > f.max * 100) && !(f.dto && ahorroDe(c) < f.dto));
}

/** Descripción real mínima (caracteres) para considerar que una ficha trae descripción propia de la tienda. La puerta de indexación está en datos/textos.ts. */
export const MIN_DESCRIPCION = 60;

/** Chollos de una versión y una categoría (igual que por modelo: Voltio no tiene versiones). */
export function chollosDeVersionCategoria(version: IdVersion, categoria: IdCategoria): CholloOficial[] {
  return chollosDeVersion(version).filter((c) => c.categoria === categoria);
}

/** Resumen real de una lista: cuántos hay, precio final mínimo y máximo y tiendas distintas. */
export function resumen(lista: CholloOficial[]) {
  const precios = lista.map(finalDe).sort((a, b) => a - b);
  return {
    total: lista.length,
    minimo: precios[0] ?? 0,
    maximo: precios[precios.length - 1] ?? 0,
    tiendas: [...new Set(lista.map((c) => c.tienda))],
  };
}

/** Los `n` primeros según el orden de la portada, con las tiendas mezcladas. */
export const primeros = (lista: CholloOficial[], n: number) => lista.slice(0, n);
