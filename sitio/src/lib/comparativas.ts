import { aplicarAfiliado, precioFinal } from "@/core";
import { CHOLLOS, cholloPorSlug } from "@/datos/chollos";
import type { CholloOficial } from "@/datos/chollos";
import bajadas from "@/datos/bajadas.json";
import datos from "@/datos/comparativas.json";
import opinionesAmazon from "@/datos/opiniones.json";
import { urlCestaAmazon } from "@/lib/amazon";
import { enlaceSalida } from "@/lib/salida";

export interface Comparativa {
  id: string;
  grupo: string;
  icono: string;
  nombre: string;
  intro: string;
  productos: { slug: string; alternativas: string[]; pros: string[]; contras: string[] }[];
}

export const COMPARATIVAS = datos as Comparativa[];

export const GRUPOS = [...new Set(COMPARATIVAS.map((c) => c.grupo))];

const OPINIONES = opinionesAmazon as Record<string, string>;
const CAMBIOS = bajadas as Record<string, { antes: number; fecha: string }>;

export interface Comparado {
  chollo: CholloOficial;
  pros: string[];
  contras: string[];
  final: number;
  /** Resumen de lo que cuentan los compradores (Amazon, que no permite copiar su nota). */
  resumen: string | null;
  /** Cambio de precio reciente: céntimos respecto al precio anterior (negativo = ha bajado). */
  cambio: { diferencia: number; porcentaje: number } | null;
  comprar: string | null;
  cesta: string | null;
  etiquetas: string[];
}

function cambioDe(c: CholloOficial): Comparado["cambio"] {
  const b = CAMBIOS[c.id];
  if (!b || b.antes === c.precioTienda) return null;
  const antes = precioFinal(b.antes, c.tienda);
  const diferencia = precioFinal(c.precioTienda, c.tienda) - antes;
  return { diferencia, porcentaje: Math.round((Math.abs(diferencia) / antes) * 100) };
}

const POR_COMPARATIVA = 4;

/** Rellena hasta 4 con productos de Amazon del mismo tipo, repartidos del más barato al más caro. */
function relleno(id: string, usados: Set<string>, huecos: number) {
  if (huecos <= 0) return [];
  const pool = CHOLLOS.filter((c) => c.tipo === id && c.puntos?.length && !usados.has(c.slug)).sort(
    (a, b) => a.precioTienda - b.precioTienda || a.slug.localeCompare(b.slug),
  );
  const n = Math.min(huecos, pool.length);
  // Se evita el extremo más caro (suele ser un pack o una pieza rara).
  const tope = Math.max(0, Math.floor((pool.length - 1) * 0.9));
  const elegidos = Array.from({ length: n }, (_, i) => pool[n === 1 ? Math.floor(tope / 2) : Math.round((i * tope) / (n - 1))]!);
  return [...new Set(elegidos)].map((c) => ({
    chollo: c,
    pros: c.puntos!.slice(0, 3),
    contras: c.modelos ? [`Solo para ${c.modelos}`] : [],
  }));
}

/** Productos de una comparativa que siguen a la venta: si el elegido ya no está, entra su alternativa de la misma tienda. */
export function comparados(c: Comparativa): Comparado[] {
  const aMano = c.productos.flatMap((p) => {
    const principal = cholloPorSlug(p.slug);
    const chollo = principal ?? p.alternativas.map(cholloPorSlug).find(Boolean);
    return chollo ? [{ chollo, pros: principal ? p.pros : [], contras: principal ? p.contras : [] }] : [];
  });
  const todos = [...aMano, ...relleno(c.id, new Set(aMano.map((x) => x.chollo.slug)), POR_COMPARATIVA - aMano.length)];
  const lista: Comparado[] = todos.map(({ chollo, pros, contras }) => ({
    chollo,
    pros,
    contras,
    final: precioFinal(chollo.precioTienda, chollo.tienda),
    resumen: OPINIONES[chollo.id] ?? null,
    cambio: cambioDe(chollo),
    comprar: enlaceSalida(chollo.slug, aplicarAfiliado(chollo.enlace), chollo.enlaceAfiliado),
    cesta: urlCestaAmazon([chollo.id]),
    etiquetas: [] as string[],
  }));
  if (lista.length > 1) {
    const barato = lista.reduce((a, b) => (b.final < a.final ? b : a));
    barato.etiquetas.push("El más barato");
  }
  return lista;
}

export const comparativaPorId = (id: string) => COMPARATIVAS.find((c) => c.id === id);

