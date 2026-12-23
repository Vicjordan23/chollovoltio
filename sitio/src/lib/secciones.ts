import { ordenar, type CholloOficial } from "@/datos/chollos";
import { listaDelBloque } from "@/lib/guias-fotos";
import type { BloqueGuia } from "@/lib/guias";
import { ofertaDe } from "@/lib/ofertas";
import { SECCIONES } from "@/lib/secciones-datos";

export * from "@/lib/secciones-datos";

/**
 * Páginas «Para…» (/para/<slug>, 23/12/2026): juntan productos de varias categorías, guías y herramientas para una necesidad.
 * Aquí está la lógica, igual en las tres webs; los textos y el menú de cada una, en secciones-datos.ts.
 */
export interface BloqueSeccion extends Omit<BloqueGuia, "titulo"> {
  titulo: string;
  icono: string;
  /** Tipo de producto (id de comparativas.json), si la categoría se queda ancha. */
  tipo?: string;
  /** Expresión regular con lo que no debe entrar. */
  sin?: string;
  /** Comparativa a la que lleva el botón de la cabecera. */
  comparativa?: string;
}

export interface SeccionWeb {
  slug: string;
  icono: string;
  /** Nombre corto para el menú y la portada. */
  nombre: string;
  titulo: string;
  h1: string;
  descripcion: string;
  intro: string[];
  consejos: string[];
  /** Enlaces a herramientas o páginas de la web. */
  utiles: { ruta: string; texto: string }[];
  bloques: BloqueSeccion[];
  /** Guías por orden; las que aún no se han publicado se omiten. */
  guias: string[];
}

export interface EntradaMenu {
  href: string;
  nombre: string;
  icono: string;
  grupo: string;
  /** No sale en la tira del móvil. */
  soloAncho?: boolean;
}

/** Colores de los recuadros, por turnos: todos dan contraste de sobra con el título en blanco. */
export const COLORES = ["#1f4e79", "#0f6b63", "#a34a00", "#5b3a8c", "#2b6e36", "#9b2242", "#4a4f57"];

const POR_BLOQUE = 8;
const MINIMO = 3;

export const SECCION_POR_SLUG = new Map(SECCIONES.map((s) => [s.slug, s]));

/** Productos de cada bloque: primero los rebajados hoy y sin repetir dentro de la página. Un bloque con menos de 3 no sale. */
export function bloquesDe(s: SeccionWeb): { b: BloqueSeccion; lista: CholloOficial[] }[] {
  const vistos = new Set<string>();
  return s.bloques.flatMap((b) => {
    const sin = b.sin ? new RegExp(b.sin, "i") : null;
    const todos = listaDelBloque(b).filter((c) => (!b.tipo || c.tipo === b.tipo) && !sin?.test(c.titulo) && !vistos.has(c.id));
    const orden = ordenar(todos, b.orden ?? "destacados");
    const lista = [...orden.filter((c) => ofertaDe(c.id)), ...orden.filter((c) => !ofertaDe(c.id))].slice(0, POR_BLOQUE);
    if (lista.length < MINIMO) return [];
    lista.forEach((c) => vistos.add(c.id));
    return [{ b, lista }];
  });
}
