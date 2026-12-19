/**
 * Modelos de coche eléctrico con accesorios propios en el catálogo (los genera scripts/importar.mjs a partir de
 * los grupos de catalogo.json). Un producto sin modelo (cable Tipo 2, inflador…) vale para todos: es universal.
 */
import lista from "../datos/modelos.json";

export type IdModelo = string;
export type IdVersion = string;

export const MODELOS: { id: IdModelo; nombre: string; marca: string; n?: number }[] = lista;

/** Accesorios a medida que necesita un modelo para salir en la web (menos que esto, su página se queda corta). */
export const MINIMO_ACCESORIOS = 20;

/** Modelos que la web ofrece para elegir: solo los que tienen al menos MINIMO_ACCESORIOS productos propios. */
export const MODELOS_WEB = MODELOS.filter((m) => (m.n ?? 0) >= MINIMO_ACCESORIOS);

/** Marcas con algún modelo en la web, de más a menos accesorios, con sus modelos dentro. */
export const MARCAS_WEB: { marca: string; n: number; modelos: typeof MODELOS_WEB }[] = [
  ...MODELOS_WEB.reduce((mapa, m) => mapa.set(m.marca, [...(mapa.get(m.marca) ?? []), m]), new Map<string, typeof MODELOS_WEB>()),
]
  .map(([marca, modelos]) => ({ marca, n: modelos.reduce((s, m) => s + (m.n ?? 0), 0), modelos }))
  .sort((a, b) => b.n - a.n || a.marca.localeCompare(b.marca));

/** Chollo Voltio no distingue generaciones: la compatibilidad exacta la da el título de cada producto. */
export const VERSIONES: { id: IdVersion; modelo: IdModelo; nombre: string; detalle: string }[] = [];

export function versionesDeModelo(_modelo: IdModelo) {
  return VERSIONES;
}

export function nombreVersion(id: IdVersion): string {
  return id;
}

export function versionesDe(_texto: string): IdVersion[] {
  return [];
}

export function nombreModelo(id: IdModelo): string {
  return MODELOS.find((m) => m.id === id)?.nombre ?? id;
}

const sinAcentos = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Modelos a partir del campo «modelos» del producto (el nombre del modelo, o vacío si es universal). */
export function modelosDe(texto: string): IdModelo[] {
  const t = sinAcentos(texto);
  const nombrados = MODELOS.filter((m) => t.includes(sinAcentos(m.nombre))).map((m) => m.id);
  return nombrados.length > 0 ? nombrados : MODELOS.map((m) => m.id);
}

export const esUniversal = (texto: string) => !texto.trim();

export interface EtiquetaModelo {
  id: string;
  texto: string;
  modelo: IdModelo | null;
  version: IdVersion | null;
}

/** Cuadros de compatibilidad: el modelo del producto o «Cualquier coche» si es universal. */
export function etiquetasDe(texto: string): EtiquetaModelo[] {
  if (esUniversal(texto)) return [{ id: "universal", texto: "Cualquier coche", modelo: null, version: null }];
  const t = sinAcentos(texto);
  return MODELOS.filter((m) => t.includes(sinAcentos(m.nombre))).map((m) => ({ id: m.id, texto: m.nombre, modelo: m.id, version: null }));
}
