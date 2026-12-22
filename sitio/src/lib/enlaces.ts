import { CHOLLOS, chollosSoloDeModelo } from "@/datos/chollos";
import type { IdCategoria } from "@/core";
import { comparativaPorId, type Comparativa } from "@/lib/comparativas";
import { A_MEDIDA, HUBS } from "@/lib/contenido";
import { publicables } from "@/lib/ranking-motor";
import { RANKINGS } from "@/lib/rankings";

/** Enlaces internos entre categoría, comparativa y artículos (22/12/2026): solo rutas que existen hoy. */

/** Comparativas de los tipos de producto que hay en una categoría, de más a menos productos. */
export function comparativasDeCategoria(id: IdCategoria, cuantas = 3): Comparativa[] {
  const cuenta = new Map<string, number>();
  for (const c of CHOLLOS) if (c.categoria === id && c.tipo) cuenta.set(c.tipo, (cuenta.get(c.tipo) ?? 0) + 1);
  return [...cuenta]
    .filter(([, n]) => n >= 3)
    .sort((a, b) => b[1] - a[1])
    .flatMap(([tipo]) => comparativaPorId(tipo) ?? [])
    .slice(0, cuantas);
}

/** Artículos «Los mejores…» de una categoría (sin los de un modelo concreto). */
export function mejoresDeCategoria(id: IdCategoria, cuantos = 3): { ruta: string; titulo: string }[] {
  return publicables(RANKINGS)
    .filter((r) => !r.filtro.modelo && [r.filtro.categoria].flat().includes(id))
    .slice(0, cuantos)
    .map((r) => ({ ruta: `/mejores/${r.slug}`, titulo: r.h1 }));
}

/** ¿Existe la página de esa categoría para ese modelo? (mismas condiciones que app/modelo/[modelo]/[categoria]). */
export function hayPaginaDeModelo(modelo: string, categoria: string): boolean {
  return !!HUBS[modelo] && (A_MEDIDA as readonly string[]).includes(categoria) && chollosSoloDeModelo(modelo).filter((c) => c.categoria === categoria).length >= 3;
}
