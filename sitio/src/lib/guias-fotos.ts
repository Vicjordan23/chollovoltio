import { CHOLLOS, chollosDeVersion, finalDe, ordenar, primeros, type CholloOficial } from "@/datos/chollos";
import { fichaIndexable } from "@/datos/textos";
import { GUIAS, type BloqueGuia, type Guia } from "./guias";

/** Mínimo de productos para pintar un bloque: una fila de 1 o 2 productos no aporta. */
export const MIN_BLOQUE = 3;
const POR_BLOQUE = 6;
/** Fotos que forman la portada de cada guía. */
const POR_PORTADA = 3;

export function listaDelBloque(b: BloqueGuia): CholloOficial[] {
  let lista = b.version ? chollosDeVersion(b.version) : CHOLLOS;
  if (b.categoria) lista = lista.filter((c) => c.categoria === b.categoria);
  if (b.maxEuros) lista = lista.filter((c) => finalDe(c) <= b.maxEuros! * 100);
  if (b.tienda) lista = lista.filter((c) => c.tienda === b.tienda);
  if (b.buscar) {
    const re = new RegExp(b.buscar, "i");
    lista = lista.filter((c) => re.test(c.titulo));
  }
  return lista;
}

/** Prefiere fichas indexables (con texto propio); si hay pocas, usa todas. */
export function seleccion(b: BloqueGuia): CholloOficial[] {
  const lista = listaDelBloque(b);
  const preferidas = lista.filter(fichaIndexable);
  return primeros(ordenar(preferidas.length >= MIN_BLOQUE ? preferidas : lista, b.orden ?? "destacados"), POR_BLOQUE);
}

/** Candidatos a portada: un producto de cada bloque por turnos, para que se vea variedad. */
function candidatos(g: Guia): CholloOficial[] {
  const porBloque = g.comparativa
    ? [CHOLLOS.filter((c) => g.comparativa!.slugs.includes(c.slug))]
    : g.bloques.map(seleccion);
  const salida: CholloOficial[] = [];
  for (let i = 0; i < POR_BLOQUE; i++) for (const lista of porBloque) if (lista[i]?.foto) salida.push(lista[i]!);
  return salida;
}

/** Fotos reales de producto para cada guía, sin repetir una foto entre guías mientras queden otras. */
const PORTADAS = (() => {
  const usadas = new Set<string>();
  return new Map(
    GUIAS.map((g) => {
      const todos = [...new Map(candidatos(g).map((c) => [c.foto, c])).values()];
      const nuevas = todos.filter((c) => !usadas.has(c.foto));
      const elegidas = [...nuevas, ...todos.filter((c) => usadas.has(c.foto))].slice(0, POR_PORTADA);
      elegidas.forEach((c) => usadas.add(c.foto));
      return [g.slug, elegidas];
    }),
  );
})();

export const portadaDe = (slug: string) => PORTADAS.get(slug) ?? [];
