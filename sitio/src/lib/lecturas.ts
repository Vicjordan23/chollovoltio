import { GUIAS } from "./guias";
import { publicables } from "./ranking-motor";
import { RANKINGS } from "./rankings";

/**
 * Enlaces internos entre guías y artículos «Los mejores…»: los que cada pieza pide en `lecturas`
 * y, de vuelta, las piezas que la enlazan a ella. Solo rutas que existen hoy (publicadas y con productos).
 */
export interface Lectura {
  ruta: string;
  titulo: string;
}

let cache: { titulos: Map<string, string>; piden: Map<string, string[]> } | null = null;

function indice() {
  if (cache) return cache;
  const piezas = [
    ...GUIAS.map((g) => ({ ruta: `/guias/${g.slug}`, titulo: g.h1, lecturas: g.lecturas ?? [] })),
    ...publicables(RANKINGS).map((r) => ({ ruta: `/mejores/${r.slug}`, titulo: r.h1, lecturas: r.lecturas ?? [] })),
  ];
  const titulos = new Map(piezas.map((p) => [p.ruta, p.titulo]));
  titulos.set("/calculadora-carga-coche-electrico", "Calculadora: cuánto tarda y cuesta cargar tu coche");
  const piden = new Map<string, string[]>();
  for (const p of piezas) for (const destino of p.lecturas) piden.set(destino, [...(piden.get(destino) ?? []), p.ruta]);
  cache = { titulos, piden };
  return cache;
}

/** Primero lo que la pieza pide enlazar, después quien la enlaza a ella; sin repetir y sin ella misma. */
export function lecturasDe(ruta: string, propias: string[] = [], cuantas = 6, excluir: string[] = []): Lectura[] {
  const { titulos, piden } = indice();
  const fuera = new Set([ruta, ...excluir]);
  const salida: Lectura[] = [];
  for (const r of [...propias, ...(piden.get(ruta) ?? [])]) {
    const titulo = titulos.get(r);
    if (!titulo || fuera.has(r)) continue;
    fuera.add(r);
    salida.push({ ruta: r, titulo });
    if (salida.length >= cuantas) break;
  }
  return salida;
}
