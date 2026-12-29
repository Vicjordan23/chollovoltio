import { crearContexto, datosDelTitulo, generarTextoFicha, jaccard, shingles, textoPlano, UMBRAL_DUPLICADO, validarTextoFicha, type TextoFicha } from "@/core";
import opiniones from "./opiniones.json";
import PROPIOS from "./textos-propios.json";
import IMPRESIONES from "./slugs-con-impresiones.json";
import { CHOLLOS, MIN_DESCRIPCION, type CholloOficial } from "./chollos";

/**
 * Texto propio de cada ficha (función pura de @/core). Se genera aquí, en el build, a partir de los datos del
 * catálogo: no se guarda en oficiales.json, que el importador diario reescribe.
 * Las opiniones son los resúmenes reales de compradores de Amazon.es (datos/opiniones.json), solo para productos Amazon.
 */
const OPINIONES = opiniones as Record<string, string>;

let contexto: ReturnType<typeof crearContexto> | null = null;
const textos = new Map<string, TextoFicha>();

export function textoDe(c: CholloOficial): TextoFicha {
  contexto ??= crearContexto(CHOLLOS);
  let t = textos.get(c.slug);
  if (!t) {
    t = generarTextoFicha(c, contexto, { opinion: c.tienda === "amazon" ? OPINIONES[c.id] : undefined });
    textos.set(c.slug, t);
  }
  return t;
}

/**
 * Fichas con texto casi idéntico a otra de la misma categoría y tienda (Jaccard de shingles de 5 palabras >= 0,8).
 * De cada pareja se queda indexable la de slug menor; la otra va a noindex para no ofrecer contenido duplicado.
 */
const duplicadas: Set<string> = (() => {
  const grupos = new Map<string, { slug: string; sh: Set<number> }[]>();
  for (const c of CHOLLOS) {
    const k = `${c.categoria}|${c.tienda}`;
    const lista = grupos.get(k) ?? [];
    lista.push({ slug: c.slug, sh: shingles(textoPlano(textoDe(c))) });
    grupos.set(k, lista);
  }
  const fuera = new Set<string>();
  for (const lista of grupos.values()) {
    for (let i = 0; i < lista.length; i++)
      for (let j = i + 1; j < lista.length; j++)
        if (jaccard(lista[i]!.sh, lista[j]!.sh) >= UMBRAL_DUPLICADO) fuera.add(lista[i]!.slug > lista[j]!.slug ? lista[i]!.slug : lista[j]!.slug);
  }
  return fuera;
})();

/**
 * Oleada de indexación (progresiva). 1 = solo fichas con texto propio escrito a mano o que Google ya ha enseñado en
 * resultados; con un dato suelto del título no basta. 2 = todas las que superan la puerta de calidad. Pasar a 2 cuando
 * Search Console confirme que Google indexa bien la oleada 1 (sin «Rastreada, actualmente sin indexar» en masa).
 */
export const OLEADA_INDEXACION: 1 | 2 = 1;

/** Texto escrito a mano para fichas concretas (datos/textos-propios.json, por slug): primero las que Google ya muestra. */
export const textoPropio = (slug: string): string[] => (PROPIOS as Record<string, string[]>)[slug] ?? [];

/** ¿Tiene la ficha algún dato propio verificable más allá del precio y la compatibilidad? */
export function tieneDatosPropios(c: CholloOficial): boolean {
  return textoPropio(c.slug).length > 0 || c.descripcion.trim().length >= MIN_DESCRIPCION || datosDelTitulo(c.titulo).length > 0 || (c.tienda === "amazon" && Boolean(OPINIONES[c.id]));
}

/**
 * Puerta de calidad para indexar fichas (index, follow y sitemap). Una ficha pasa si su texto propio es válido (120-250
 * palabras, sin valores rotos ni HTML, FAQ completas), no es casi duplicado de otra, no está en «Otros» (categoría sin
 * consejo propio) salvo que tenga descripción real escrita, y entra en la oleada de indexación vigente. Desde el
 * 29/12/2026 solo decide qué fichas se enseñan antes en las guías: ver TODAS_ABIERTAS.
 */
export function fichaConTexto(c: CholloOficial): boolean {
  if (duplicadas.has(c.slug)) return false;
  if (validarTextoFicha(textoDe(c)).length > 0) return false;
  if (c.categoria === "otros" && c.descripcion.trim().length < MIN_DESCRIPCION) return false;
  return OLEADA_INDEXACION >= 2 || textoPropio(c.slug).length > 0 || CON_IMPRESIONES.has(c.slug);
}

/**
 * Fichas que Google ya mostró (Search Console, 15-23/12/2026): se mantienen indexables aunque su texto sea plantilla.
 * El resto sale del índice y del sitemap desde el 25/12/2026: la descripción es la de Amazon, y el 21/12 Google había
 * dejado 93 páginas indexadas de 270 y rechazaba también guías y comparativas. Para añadir una ficha: su slug en
 * slugs-con-impresiones.json o un texto escrito a mano en textos-propios.json.
 */
const CON_IMPRESIONES = new Set<string>(IMPRESIONES as string[]);

/**
 * 29/12/2026, decisión de vic: todas las fichas se ofrecen a Google (index y sitemap). Con `false` vuelve la puerta de
 * calidad de antes (`fichaConTexto`), por si Search Console vuelve a dejar muchas en «Rastreada, actualmente sin indexar».
 */
const TODAS_ABIERTAS: boolean = true;

/** ¿Va la ficha a Google? */
export const fichaIndexable = (c: CholloOficial): boolean => TODAS_ABIERTAS || fichaConTexto(c);

/** Cuántas fichas pasan la puerta (para informes). */
export const totalIndexables = () => CHOLLOS.filter(fichaIndexable).length;
