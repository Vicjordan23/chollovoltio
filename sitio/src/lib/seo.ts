import type { Metadata } from "next";
import CON_DATOS from "@/datos/rutas-con-datos.json";
import { sinCortar } from "@/lib/titulo-ficha";
import { TITULOS_SEO } from "@/lib/titulos-seo";

export { acortarSinPuntos } from "@/core";

/** Imagen para compartir por defecto (logo dibujado a mano, sin IA). Las fichas usan la foto del producto. */
export const OG_POR_DEFECTO = "/og.jpg";

/** Recorta un texto a `max` caracteres sin partir palabras. */
export function acortar(texto: string, max: number): string {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max - 1);
  const ultimo = corte.lastIndexOf(" ");
  return `${(ultimo > max * 0.6 ? corte.slice(0, ultimo) : corte).replace(/[\s,.;:\-–]+$/, "")}…`;
}

/**
 * Páginas que Google ya enseñaba el 29/12/2026 (Search Console, 3 meses). Conservan el título y la descripción de
 * entonces: cambiarlos podría moverlas de puesto. Al revisar los datos se puede vaciar la lista.
 */
const CONGELADAS = new Set<string>(CON_DATOS as string[]);
export const congelada = (ruta: string): boolean => CONGELADAS.has(ruta);

/** Google corta los títulos a partir de unos 60 caracteres: fuera las coletillas del final si no caben. */
const COLETILLAS = [/ \((?:\d{4}|\d{2}\/\d{2}\/\d{4}|comparativa[^)]*)\)$/, / y precios$/, / a medida$/, /: \d+ opciones$/];
const tituloQueCabe = (t: string): string => COLETILLAS.reduce((x, c) => (x.length > 60 ? x.replace(c, "") : x), t);

/**
 * Metadatos completos de una página indexable: título, descripción, canonical propio, hreflang es-ES,
 * Open Graph y Twitter con imagen. Un `openGraph` de página reemplaza al del layout, por eso se rellena entero aquí.
 */
export function metaPagina(raw: { titulo: string; descripcion: string; ruta: string; imagen?: string; absoluto?: boolean; noindex?: boolean; producto?: boolean; ingles?: string; espanol?: string }): Metadata {
  const fija = congelada(raw.ruta);
  const p = fija ? { ...raw, descripcion: acortar(raw.descripcion, 158) } : { ...raw, titulo: TITULOS_SEO[raw.ruta] ?? tituloQueCabe(raw.titulo), descripcion: sinCortar(raw.descripcion) };
  const imagen = p.imagen ?? OG_POR_DEFECTO;
  const es = p.espanol ?? p.ruta;
  const idiomas = p.ingles ? { "es-ES": es, en: p.ingles, "x-default": es } : { "es-ES": p.ruta, "x-default": p.ruta };
  const locale = p.ingles === p.ruta ? "en_US" : "es_ES";
  return {
    // «· Chollo Voltio» suma 15 caracteres: si el título ya es largo, va sin la marca para que Google no lo corte.
    title: p.absoluto || p.titulo.length > (fija ? 50 : 44) ? { absolute: p.titulo } : p.titulo,
    description: p.descripcion,
    alternates: { canonical: p.ruta, languages: idiomas },
    // Next no tipa og:type «product»: en fichas se omite `type` y se añade la etiqueta a mano.
    openGraph: { title: p.titulo, description: p.descripcion, url: p.ruta, siteName: "Chollo Voltio", locale, ...(p.producto ? {} : { type: "website" as const }), images: [imagen] },
    ...(p.producto ? { other: { "og:type": "product" } } : {}),
    twitter: { card: "summary_large_image", title: p.titulo, description: p.descripcion, images: [imagen] },
    robots: p.noindex ? { index: false, follow: true } : undefined,
  };
}
