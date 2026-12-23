import { finalDe, type CholloOficial } from "@/datos/chollos";
import type { BloqueGuia } from "@/lib/guias";
import { listaDelBloque } from "@/lib/guias-fotos";
import { KITS } from "@/lib/kits-datos";
import { ofertaDe } from "@/lib/ofertas";

/**
 * Kits en un clic (/kits, 23/12/2026, pedido de Vic): varios productos que se usan juntos, a la cesta de Amazon de una vez.
 * Aquí está la lógica, igual en las tres webs; los kits de cada una, en kits-datos.ts.
 */
export interface PiezaKit extends Pick<BloqueGuia, "version" | "categoria" | "maxEuros" | "buscar"> {
  nombre: string;
  /** Para qué sirve en este kit o qué mirar antes de comprarla. */
  texto: string;
  /** Tipo de producto (id de comparativas.json). */
  tipo?: string;
  /** Expresión regular con lo que no debe entrar: se mira en el título corto y en el completo. */
  sin?: string;
  /** Precio por debajo del cual el producto suele ser otra cosa (un repuesto, una pieza suelta). */
  minEuros?: number;
  /** Si no hay producto para esta pieza, el kit sale igual sin ella. */
  opcional?: boolean;
}

export interface Kit {
  id: string;
  icono: string;
  titulo: string;
  texto: string;
  /** Slugs de /para/ donde también sale. */
  en: string[];
  piezas: PiezaKit[];
}

/** Lo justo de cada producto para el navegador. */
export interface OpcionKit {
  asin: string;
  slug: string;
  titulo: string;
  foto: string;
  /** Céntimos. */
  precio: number;
  desde: boolean;
  /** Rebaja de hoy en %, si la hay. */
  rebaja?: number;
}

export interface KitListo extends Omit<Kit, "piezas"> {
  piezas: { nombre: string; texto: string; opciones: OpcionKit[] }[];
}

const OPCIONES = 3;
const MIN_PIEZAS = 2;

const precioDe = (c: CholloOficial) => ofertaDe(c.id)?.ahora ?? finalDe(c);

function candidatos(p: PiezaKit): CholloOficial[] {
  const sin = p.sin ? new RegExp(p.sin, "i") : null;
  return listaDelBloque({ titulo: p.nombre, tienda: "amazon", version: p.version, categoria: p.categoria, maxEuros: p.maxEuros, buscar: p.buscar })
    .filter((c) => (!p.tipo || c.tipo === p.tipo) && !sin?.test(`${c.titulo} ${c.tituloCompleto ?? ""}`) && precioDe(c) >= (p.minEuros ?? 0) * 100)
    .sort((a, b) => Number(Boolean(ofertaDe(b.id))) - Number(Boolean(ofertaDe(a.id))) || precioDe(a) - precioDe(b) || a.id.localeCompare(b.id));
}

/** Primero lo rebajado hoy y luego lo más barato que cumple. Sin producto para una pieza obligatoria, el kit no sale. */
function preparar(k: Kit): KitListo | null {
  const usados = new Set<string>();
  const piezas: KitListo["piezas"] = [];
  for (const p of k.piezas) {
    const opciones = candidatos(p)
      .filter((c) => !usados.has(c.id))
      .slice(0, OPCIONES);
    if (!opciones.length) {
      if (p.opcional) continue;
      return null;
    }
    opciones.forEach((c) => usados.add(c.id));
    piezas.push({
      nombre: p.nombre,
      texto: p.texto,
      opciones: opciones.map((c) => ({
        asin: c.id,
        slug: c.slug,
        titulo: c.titulo,
        foto: c.foto,
        precio: precioDe(c),
        desde: c.desde && !ofertaDe(c.id),
        rebaja: ofertaDe(c.id)?.pct,
      })),
    });
  }
  return piezas.length >= MIN_PIEZAS ? { ...k, piezas } : null;
}

export const KITS_LISTOS: KitListo[] = KITS.flatMap((k) => preparar(k) ?? []);

/** Kits que tocan en una página /para/<slug>. */
export const kitsDe = (seccion: string) => KITS_LISTOS.filter((k) => k.en.includes(seccion));
