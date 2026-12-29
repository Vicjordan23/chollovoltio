import type { PreguntaFrecuente } from "@/core";
import datos from "@/datos/problemas-coches.json";

/** Texto con **negrita** y notas [^n] que apuntan a `fuentes`. Una lista es una matriz de textos. */
export interface ProblemasCoche {
  id: string;
  titulo: string;
  descripcion: string;
  respuesta: string[];
  /** Cuándo se consultaron sus fuentes, si no fue en FECHA_PROBLEMAS. */
  fecha?: string;
  claves: string[];
  tabla: { cabeceras: string[]; filas: string[][]; nota?: string };
  secciones: { titulo: string; bloques: (string | string[])[] }[];
  preguntas: PreguntaFrecuente[];
  fuentes: { n: number; texto: string; urls: string[] }[];
}

export const FECHA_PROBLEMAS = "26/12/2026";
export const PROBLEMAS: ProblemasCoche[] = datos;
export const PROBLEMAS_POR_ID = new Map(PROBLEMAS.map((p) => [p.id, p]));
export const rutaProblemas = (id: string) => `/coches/${id}/problemas`;
