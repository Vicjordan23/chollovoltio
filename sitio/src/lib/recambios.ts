import type { IdCategoria, PreguntaFrecuente } from "@/core";
import datos from "@/datos/recambios-coches.json";

export interface PiezaCoche {
  pieza: string;
  medida: string;
  version: string;
  nota?: string;
  fuente: string;
}

/** Medidas y recambios de un coche. Los entrega Muse y los mete `scripts/recambios.mjs`. */
export interface RecambiosCoche {
  id: string;
  /** Cuándo se consultaron las fuentes. */
  fecha: string;
  titulo: string;
  descripcion: string;
  respuesta: string[];
  piezas: PiezaCoche[];
  /** Lo que se buscó y no aparece en ninguna fuente fiable: se dice, no se rellena. */
  sinDato: string[];
  preguntas: PreguntaFrecuente[];
}

/** Nombre para el lector y, si aquí hay algo que le sirva para esa pieza, su categoría. En el orden en que se pintan. */
const PIEZAS: Record<string, { nombre: string; categoria?: IdCategoria; gancho?: string }> = {
  neumáticos: { nombre: "Neumáticos" },
  presión: { nombre: "Presión de los neumáticos", categoria: "infladores", gancho: "Infladores con parada automática" },
  "rueda de repuesto o kit": { nombre: "Rueda de repuesto o kit" },
  "pila de la llave": { nombre: "Pila de la llave", categoria: "llaves", gancho: "Fundas de llave" },
  "batería 12 V": { nombre: "Batería de 12 V", categoria: "arrancadores", gancho: "Arrancadores de batería" },
  "escobilla conductor": { nombre: "Escobilla del conductor" },
  "escobilla acompañante": { nombre: "Escobilla del acompañante" },
  "escobilla trasera": { nombre: "Escobilla trasera" },
  "filtro de habitáculo": { nombre: "Filtro de habitáculo" },
  pantalla: { nombre: "Pantalla", categoria: "pantalla", gancho: "Protectores de pantalla" },
  isofix: { nombre: "ISOFIX" },
  v2l: { nombre: "V2L (sacar corriente del coche)" },
  "barras de techo": { nombre: "Barras de techo" },
  "carga en el techo": { nombre: "Carga en el techo" },
  "bola de remolque": { nombre: "Remolque" },
};
const ORDEN = Object.keys(PIEZAS);

export const RECAMBIOS: RecambiosCoche[] = datos;
export const RECAMBIOS_POR_ID = new Map(RECAMBIOS.map((r) => [r.id, r]));
export const rutaRecambios = (id: string) => `/coches/${id}/recambios`;

/** Las piezas juntas por tipo y en orden, con los números de sus fuentes. */
export function grupos(r: RecambiosCoche) {
  const fuentes = [...new Set(r.piezas.map((p) => p.fuente))];
  return {
    fuentes,
    grupos: ORDEN.filter((k) => r.piezas.some((p) => p.pieza === k)).map((k) => ({
      ...PIEZAS[k],
      filas: r.piezas.filter((p) => p.pieza === k).map((p) => ({ ...p, n: fuentes.indexOf(p.fuente) + 1 })),
    })),
    sinDato: r.sinDato.map((k) => (PIEZAS[k]?.nombre ?? k).replace(/^[A-ZÁÉÍÓÚ](?=[a-záéíóú])/, (x) => x.toLowerCase())),
  };
}
