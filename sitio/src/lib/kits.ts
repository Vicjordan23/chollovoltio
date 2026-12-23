import { CHOLLOS, finalDe, ordenar, type CholloOficial } from "@/datos/chollos";
import { KITS_WEB } from "@/lib/kits-datos";

/**
 * Kits en un clic (/kits, 23/12/2026): varios productos que se usan juntos y un botón que los mete todos en la cesta de Amazon.
 * Aquí está la lógica, igual en las tres webs; los kits de cada una, en kits-datos.ts.
 */
export interface Pieza {
  nombre: string;
  porque: string;
  /** Productos elegidos a mano, por orden: entra el primero que siga en el catálogo. */
  asins?: string[];
  /** Si no queda ninguno (o no se eligió), el primero del catálogo que cumpla esto. */
  busca?: { categoria: string; titulo: string; sin?: string };
  /** Sale en la lista sin marcar: hay quien ya lo tiene. */
  opcional?: boolean;
}

export interface Kit {
  slug: string;
  icono: string;
  nombre: string;
  titulo: string;
  descripcion: string;
  intro: string;
  /** Lo que hay que comprobar antes de comprar. */
  ojo: string[];
  piezas: Pieza[];
  /** Enlaces a herramientas o páginas de la web. */
  utiles?: { ruta: string; texto: string }[];
}

export interface PiezaConProducto {
  pieza: Pieza;
  chollo: CholloOficial;
}

const MINIMO = 3;
const POR_ID = new Map(CHOLLOS.map((c) => [c.id, c]));

function elegir(p: Pieza, vistos: Set<string>): CholloOficial | undefined {
  const fijo = p.asins?.map((a) => POR_ID.get(a)).find((c) => c && !vistos.has(c.id));
  if (fijo || !p.busca) return fijo;
  const { categoria, titulo, sin } = p.busca;
  const si = new RegExp(titulo, "i");
  const no = sin ? new RegExp(sin, "i") : null;
  const lista = CHOLLOS.filter((c) => {
    const t = c.tituloCompleto ?? c.titulo;
    return c.categoria === categoria && si.test(t) && !no?.test(t) && !vistos.has(c.id);
  });
  return ordenar(lista, "destacados")[0];
}

/** Productos del kit; sin repetir y saltando las piezas de las que hoy no hay ninguno. */
function piezasDe(k: Kit): PiezaConProducto[] {
  const vistos = new Set<string>();
  return k.piezas.flatMap((pieza) => {
    const chollo = elegir(pieza, vistos);
    if (!chollo) return [];
    vistos.add(chollo.id);
    return [{ pieza, chollo }];
  });
}

/** Kits que se publican: los que tienen hoy al menos tres productos. */
export const KITS = KITS_WEB.map((kit) => {
  const piezas = piezasDe(kit);
  return { kit, piezas, total: piezas.filter((x) => !x.pieza.opcional).reduce((s, x) => s + finalDe(x.chollo), 0) };
}).filter((k) => k.piezas.length >= MINIMO);

export const KIT_POR_SLUG = new Map(KITS.map((k) => [k.kit.slug, k]));

/** Nombre con el que se anota en el recuento propio el clic en la cesta de un kit (`kit-<slug>`). */
export const nombreDeClic = (slug: string) => (slug.startsWith("kit-") ? KIT_POR_SLUG.get(slug.slice(4))?.kit.nombre : undefined);
