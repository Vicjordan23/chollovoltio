/**
 * Título y descripción para Google de las fichas (29/12/2026). Puro, sin React ni Next, para poder probarlo.
 * Antes el título llevaba el precio: cambiaba casi a diario y dejaba el nombre del producto a medias
 * («… para baterí por 54,99 €»). El precio sigue en la descripción.
 */
const COLGADOS = /[\s,.;:\-–+&/|([]+$/;
const CONECTORES = /(?:^|\s)(?:de|del|la|el|los|las|para|con|sin|y|e|o|en|a|al|por|un|una|su|más|compatibles?|aptas?|aptos?|model|modelo|incluye|ideal)$/i;

/** Recorta a `max` por una palabra entera, sin paréntesis abiertos, conectores colgando ni «…». */
export function nombreLimpio(titulo: string, max: number): string {
  let t = titulo.replace(/…/g, " ").replace(/\s+([,;:])/g, "$1").replace(/\s+/g, " ").trim();
  const cortado = t.length > max || /…\s*$/.test(titulo);
  if (t.length > max) {
    const corte = t.slice(0, max + 1);
    const ultimo = corte.lastIndexOf(" ");
    t = ultimo > max * 0.5 ? corte.slice(0, ultimo) : corte.slice(0, max);
  }
  for (let antes = ""; antes !== t; ) {
    antes = t;
    if ((t.match(/\(/g)?.length ?? 0) > (t.match(/\)/g)?.length ?? 0)) t = t.slice(0, t.lastIndexOf("("));
    t = t.replace(COLGADOS, "");
    if (cortado) t = t.replace(CONECTORES, "").replace(/ (?:de|y|MV) \d{1,3}$/i, "");
  }
  return t;
}

export interface DatosFicha {
  id: string;
  titulo: string;
  categoria: string;
}

/** Qué es el producto, por categoría: se añade cuando el recorte se lo ha comido. */
export type Pistas = Partial<Record<string, [busca: RegExp, texto: string]>>;

function base(c: DatosFicha, pistas: Pistas, max: number): string {
  const t = nombreLimpio(c.titulo, max);
  const p = pistas[c.categoria];
  if (!p || p[0].test(t) || !p[0].test(c.titulo)) return t;
  return `${nombreLimpio(c.titulo, max - p[1].length - 2)}: ${p[1]}`;
}

/** Títulos de todas las fichas, distintos entre sí: los que coinciden llevan la referencia de Amazon. */
export function titulosDeFichas(lista: readonly DatosFicha[], pistas: Pistas, coletilla: string): Map<string, string> {
  const veces = new Map<string, number>();
  for (const c of lista) {
    const t = base(c, pistas, 60).toLowerCase();
    veces.set(t, (veces.get(t) ?? 0) + 1);
  }
  return new Map(
    lista.map((c) => {
      let t = base(c, pistas, 60);
      if ((veces.get(t.toLowerCase()) ?? 0) > 1) t = `${base(c, pistas, 60 - c.id.length - 3)} (${c.id})`;
      return [c.id, t.length + coletilla.length <= 60 ? `${t}${coletilla}` : t];
    }),
  );
}

/** Une frases enteras mientras quepan: así Google no enseña una descripción a medias. De una lista, la primera que quepa. */
export function frasesQueCaben(frases: readonly (string | readonly string[])[], max = 158): string {
  let t = "";
  for (const f of frases) {
    const cabe = [f].flat().find((x) => x && (!t || t.length + 1 + x.length <= max));
    if (cabe) t = t ? `${t} ${cabe}` : cabe;
  }
  return t;
}

/** Quita el «…» a una descripción larga: corta por la última frase o coma que deje un texto con sentido. */
export function sinCortar(texto: string, max = 158): string {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max);
  const punto = corte.lastIndexOf(". ");
  if (punto >= 90) return corte.slice(0, punto + 1);
  const coma = Math.max(corte.lastIndexOf(", "), corte.lastIndexOf("; "), corte.lastIndexOf(": "));
  if (coma >= 100) return `${corte.slice(0, coma)}.`;
  return `${nombreLimpio(corte, max - 1)}.`;
}
