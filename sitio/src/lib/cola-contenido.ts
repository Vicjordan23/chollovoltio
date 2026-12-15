import { CHOLLOS } from "@/datos/chollos";
import { GUIAS } from "@/lib/guias";

export interface TocaCrear {
  que: "Guía o review" | "Comparativa";
  nombre: string;
  clics: number;
  slugs: string[];
}

/** Productos que se pueden comparar entre sí: mismo tipo de pieza, no solo la misma categoría. */
const TIPOS = ["salpicadero", "pedal", "(parasol|sombrilla).*techo|techo.*(parasol|sombrilla)", "parasol|sombrilla", "alfombrilla", "maletero.*organizador|organizador.*maletero", "consola|reposabrazos", "asiento", "volante", "umbral", "protector(es)? de pantalla", "wall connector|wallbox|cargador port|cargador de pared", "llavero|tarjeta llave", "aler[oó]n|spoiler", "amortiguador", "inflador", "faldilla", "tapacubos|llanta"];

/** Qué contenido toca crear según los clics a Amazon de 7 días: 3 en un producto = guía o review; 2 productos del mismo tipo = comparativa. Lo ya escrito no sale. */
export function colaContenido(clics: { slug: string }[]): TocaCrear[] {
  const porSlug = new Map<string, number>();
  for (const c of clics) porSlug.set(c.slug, (porSlug.get(c.slug) ?? 0) + 1);
  const escrito = JSON.stringify(GUIAS);
  const cola: TocaCrear[] = [];
  const porTipo = new Map<string, { slug: string; titulo: string; n: number }[]>();
  for (const [slug, n] of [...porSlug].sort((a, b) => b[1] - a[1])) {
    const chollo = CHOLLOS.find((c) => c.slug === slug);
    if (!chollo) continue;
    if (n >= 3 && !escrito.includes(`"${slug}"`) && !escrito.includes(`/chollo/${slug}`)) cola.push({ que: "Guía o review", nombre: chollo.titulo, clics: n, slugs: [slug] });
    const tipo = TIPOS.find((t) => new RegExp(t, "i").test(chollo.titulo));
    if (tipo) porTipo.set(tipo, [...(porTipo.get(tipo) ?? []), { slug, titulo: chollo.titulo, n }]);
  }
  for (const [tipo, l] of porTipo) {
    const top = l.slice(0, 4);
    const hecha = GUIAS.some((g) => top.filter((p) => g.comparativa?.slugs.includes(p.slug)).length >= 2);
    if (l.length < 2 || hecha) continue;
    cola.push({ que: "Comparativa", nombre: `${tipo.split("|")[0]}: ${top.map((p) => p.titulo).join(" · ")}`, clics: l.reduce((a, p) => a + p.n, 0), slugs: top.map((p) => p.slug) });
  }
  return cola.sort((a, b) => Number(a.que === "Comparativa") - Number(b.que === "Comparativa") || b.clics - a.clics);
}
