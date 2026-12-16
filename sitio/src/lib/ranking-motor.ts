import type { IdCategoria, IdModelo, PreguntaFrecuente } from "@/core";
import { ahorroDe, CHOLLOS, finalDe, rebajaDe, type CholloOficial } from "@/datos/chollos";

/**
 * Artículos «Los N mejores…» (15/12/2026, pedido de vic: el estilo de Recetas de Airfryer).
 * Todo sale del catálogo real: título y ventajas que anuncia el vendedor en Amazon.es y el precio de hoy.
 * Nada de pruebas propias, notas ni opiniones inventadas: lo que se dice de cada producto se dice «según la ficha».
 */

/** Dato que se saca del título o de las ventajas de la ficha para la tabla comparativa. */
export interface DatoRanking {
  etiqueta: string;
  /** Expresión regular (insensible a mayúsculas). Si tiene grupo 1, se muestra el grupo; si no, «Sí». */
  re: string;
  /** Texto final a partir de lo capturado (por ejemplo, añadir la unidad). */
  formato?: (captura: string) => string;
}

/** Ventaja o pega que se detecta en la ficha. `$1` se sustituye por el grupo 1. */
export interface Rasgo {
  re: string;
  texto: string;
}

/** Caso de uso para la tabla «cuál elegir según tu caso». */
export interface Caso {
  caso: string;
  /** El primero del ranking cuya ficha cumpla esto. */
  re: string;
  porque: string;
}

export interface Ranking {
  slug: string;
  /** Título SEO. Se le añade el año si no lo lleva. */
  titulo: string;
  h1: string;
  descripcion: string;
  /** Frase para la tarjeta del índice. */
  resumen: string;
  /** Grupo del índice. */
  grupo: "Carga y energía" | "Interior" | "Seguridad y viaje" | "Por modelo" | "Por precio";
  filtro: { categoria?: IdCategoria | IdCategoria[]; modelo?: IdModelo; soloModelo?: boolean; buscar?: string; excluir?: string; maxEuros?: number };
  /** Cuántos como mucho (por defecto 7). */
  n?: number;
  /** Respuesta rápida: frase editorial; la página añade los nombres reales. */
  respuesta: string;
  intro: string[];
  datos: DatoRanking[];
  pros: Rasgo[];
  /** Pega si la ficha cumple `re`. */
  contras?: Rasgo[];
  /** Pega si la ficha NO dice nada que cumpla `re` (algo que no consta). */
  faltas?: Rasgo[];
  casos?: Caso[];
  queMirar: string[];
  errores: string[];
  preguntas: PreguntaFrecuente[];
  /** Otros artículos y comparativas relacionados. */
  relacionados?: string[];
  /** Día de publicación (AAAA-MM-DD, hora de Madrid). Antes no existe. Ver calendario.ts. */
  publicar?: string;
  /** Rutas internas (/guias/…, /mejores/…) que se enlazan en «Sigue leyendo». Las que aún no existen se omiten. */
  lecturas?: string[];
  comparativa?: string;
}

export interface PuestoRanking {
  c: CholloOficial;
  puesto: number;
  pros: string[];
  contras: string[];
  datos: string[];
  /** Ventajas resumidas de la ficha (solo la frase titular de cada una). */
  ficha: string[];
}

/** Mínimo de productos para publicar un artículo «Los mejores». */
export const MINIMO_RANKING = 3;

const re = (patron: string) => new RegExp(patron, "i");

/** Todo el texto que anuncia el vendedor. */
export const textoFicha = (c: CholloOficial) => [c.tituloCompleto ?? c.titulo, ...(c.puntos ?? [])].join(" · ");

function sustituir(texto: string, m: RegExpMatchArray) {
  return texto.replace("$1", (m[1] ?? "").trim());
}

/** Frase titular de una ventaja de Amazon («Potencia de succión: …» → «Potencia de succión»), o su arranque. */
export function titular(punto: string): string {
  const limpio = punto.replace(/[【】\[\]]/g, " ").replace(/\s+/g, " ").trim();
  const dos = limpio.match(/^(.{6,90}?)[:：]/);
  if (dos) return dos[1]!.trim();
  // «Batería y tiempo de carga Este aspirador…»: el titular acaba donde empieza la frase.
  const frase = limpio.match(/^(.{6,70}?)\s+(?:Este|Esta|Estos|Estas|Nuestro|Nuestra|Con|Gracias|El|La|Los|Las|Su|Sus)\s/);
  if (frase) return frase[1]!.trim();
  const corto = limpio.slice(0, 110);
  return corto.length < limpio.length ? `${corto.replace(/\s+\S*$/, "")}…` : corto;
}

export function candidatos(r: Ranking): CholloOficial[] {
  const f = r.filtro;
  const cats = f.categoria ? (Array.isArray(f.categoria) ? f.categoria : [f.categoria]) : null;
  return CHOLLOS.filter((c) => {
    if (cats && !cats.includes(c.categoria)) return false;
    if (f.modelo) {
      const suyo = c.modelos.toLowerCase().includes(f.modelo.replace(/-/g, " ").toLowerCase()) || slugModelo(c.modelos) === f.modelo;
      if (f.soloModelo ? !suyo : !(suyo || !c.modelos)) return false;
    }
    if (f.buscar && !re(f.buscar).test(textoFicha(c))) return false;
    if (f.excluir && re(f.excluir).test(c.tituloCompleto ?? c.titulo)) return false;
    if (f.maxEuros && finalDe(c) > f.maxEuros * 100) return false;
    return true;
  });
}

const slugModelo = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Ventajas que encajan con la ficha, sin repetir. */
function prosDe(r: Ranking, c: CholloOficial): string[] {
  const t = textoFicha(c);
  const salida: string[] = [];
  for (const p of r.pros) {
    const m = t.match(re(p.re));
    if (m) salida.push(sustituir(p.texto, m));
  }
  return [...new Set(salida)];
}

/**
 * Orden: primero las fichas que anuncian más de lo que importa en ese tipo de producto (ventajas detectadas),
 * luego las que hoy tienen rebaja real y, a igualdad, la más barata. Se explica tal cual en la página.
 */
export function ranking(r: Ranking): PuestoRanking[] {
  const lista = candidatos(r)
    .map((c) => ({ c, pros: prosDe(r, c) }))
    .sort((a, b) => b.pros.length - a.pros.length || Number(!!rebajaDe(b.c)) - Number(!!rebajaDe(a.c)) || finalDe(a.c) - finalDe(b.c))
    .slice(0, r.n ?? 7);
  if (lista.length === 0) return [];
  const precios = lista.map((x) => finalDe(x.c));
  const min = Math.min(...precios);
  const max = Math.max(...precios);
  return lista.map(({ c, pros }, i) => {
    const t = textoFicha(c);
    const extraPros = [...pros];
    const rebaja = rebajaDe(c);
    if (rebaja && rebaja.pct >= 10) extraPros.push(`Hoy tiene una rebaja real del ${rebaja.pct} % en Amazon.`);
    if (finalDe(c) === min && lista.length > 2) extraPros.push("Es el más barato de esta lista.");
    const contras: string[] = [];
    for (const k of r.contras ?? []) {
      const m = t.match(re(k.re));
      if (m) contras.push(sustituir(k.texto, m));
    }
    for (const k of r.faltas ?? []) if (!re(k.re).test(t)) contras.push(k.texto);
    if (finalDe(c) === max && lista.length > 2 && min < max) contras.push("Es el más caro de esta lista.");
    if (contras.length === 0) contras.push("La ficha no da más datos técnicos: compáralos en Amazon antes de comprar.");
    const datos = r.datos.map((d) => {
      const m = t.match(re(d.re));
      if (!m) return "No consta";
      const v = (m[1] ?? "Sí").trim();
      return d.formato ? d.formato(v) : v;
    });
    return {
      c,
      puesto: i + 1,
      pros: [...new Set(extraPros)].slice(0, 4),
      contras: [...new Set(contras)].slice(0, 3),
      datos,
      ficha: (c.puntos ?? []).slice(0, 3).map(titular),
    };
  });
}

/** Tabla «cuál elegir según tu caso»: casos propios y tres automáticos (más completo, más barato, más rebajado). */
export function casosDe(r: Ranking, puestos: PuestoRanking[]): { caso: string; p: PuestoRanking; porque: string }[] {
  if (puestos.length === 0) return [];
  const usados = new Set<string>();
  const salida: { caso: string; p: PuestoRanking; porque: string }[] = [];
  const poner = (caso: string, p: PuestoRanking | undefined, porque: string) => {
    if (!p) return;
    salida.push({ caso, p, porque });
    usados.add(p.c.slug);
  };
  const primero = puestos[0]!;
  poner("Lo quieres todo", primero, primero.pros.length > 1 ? `Es la ficha más completa: ${primero.pros.slice(0, 2).map((p) => p.replace(/\.$/, "").toLowerCase()).join("; ")}.` : "Es la ficha más completa de la lista.");
  for (const k of r.casos ?? []) {
    const p = puestos.find((x) => !usados.has(x.c.slug) && re(k.re).test(textoFicha(x.c)));
    poner(k.caso, p, k.porque);
  }
  const barato = [...puestos].sort((a, b) => finalDe(a.c) - finalDe(b.c))[0];
  if (barato && !usados.has(barato.c.slug)) poner("Gastar lo mínimo", barato, "El precio más bajo de la lista hoy.");
  const rebajado = [...puestos].filter((x) => ahorroDe(x.c) >= 10).sort((a, b) => ahorroDe(b.c) - ahorroDe(a.c))[0];
  if (rebajado && !usados.has(rebajado.c.slug)) poner("Aprovechar una rebaja", rebajado, `Hoy está un ${ahorroDe(rebajado.c)} % por debajo de su precio anterior.`);
  return salida;
}

/** Artículos con productos suficientes para publicarse. */
export function publicables<T extends Ranking>(lista: T[]): T[] {
  return lista.filter((r) => ranking(r).length >= MINIMO_RANKING);
}
