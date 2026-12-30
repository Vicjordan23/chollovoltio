import { kmPorNoche, respuestaCargador, rutaCargador } from "@/lib/cargador";
import { DUELOS, filasDuelo, nombreDuelo, slugDuelo } from "@/lib/duelos";
import { FICHA_POR_ID, FICHAS, FICHAS_TOP, num, segunVersion, textoBomba } from "@/lib/fichas";
import { GUIAS, type Guia } from "@/lib/guias";
import { GUIAS_TEMPORADA } from "@/lib/guias-temporada";
import { PROBLEMAS, rutaProblemas } from "@/lib/problemas";

/**
 * Lo que se puede poner en un pin de Pinterest (30/12/2026, igual que en Chollobrico): solo datos y consejos que ya están en
 * la web, sin fotos de Amazon ni precios. Lo lee pines.py, que dibuja las imágenes y prepara los canales.
 */
export interface Pin {
  id: string;
  tablero: "coches" | "comparativas" | "carga" | "problemas" | "consejos";
  titulo: string;
  /** Línea bajo el título: de qué son los puntos. */
  sub?: string;
  /** [parte destacada, explicación]; la destacada puede ir vacía. */
  puntos: [string, string][];
  texto: string;
  ruta: string;
}

const MAXIMO = 5;
/** «Ángulo de oscilación: con más ángulo…» → la primera parte va destacada. */
const sueltos = (lista: string[]): [string, string][] =>
  lista.slice(0, MAXIMO).map((t) => {
    const corte = t.lastIndexOf(": ", 45);
    return corte > 0 ? [t.slice(0, corte), t.slice(corte + 2, corte + 3).toUpperCase() + t.slice(corte + 3)] : ["", t];
  });
/** Quita las negritas y las notas [^n], que solo tienen sentido en la página. */
const limpio = (t: string) => t.replace(/\[\^\d+\]/g, "").replaceAll("**", "").trim();

const DEL_DUELO = ["Autonomía real estimada", "Maletero", "Carga rápida, pico"];
/** Las de temporada caducan y las de un modelo concreto repiten la ficha. */
const DE_TEMPORADA = new Set(GUIAS_TEMPORADA.map((g) => g.slug));
const sirve = (g: Guia) => !DE_TEMPORADA.has(g.slug) && !g.version && !g.comparativa && !/regalo/.test(g.slug) && g.comoElegir.length >= 3;

export function pines(): Pin[] {
  return [
    ...FICHAS.map((f): Pin => {
      const bomba = textoBomba(f);
      const abatidos = segunVersion(f, (v) => v.maleteroMax);
      return {
        id: `coche-${f.id}`,
        tablero: "coches",
        titulo: `${f.nombre}: autonomía real, maletero y medidas`,
        puntos: [
          ["Autonomía real", `${segunVersion(f, (v) => v.real)} km de uso mixto. Oficial: ${segunVersion(f, (v) => v.wltp)} km`],
          ["Maletero", `${segunVersion(f, (v) => v.maletero)} litros${abatidos ? `. Con asientos abatidos, ${abatidos}` : ""}`],
          ["Medidas", `${num(f.largo)} cm de largo, ${num(f.ancho)} de ancho y ${num(f.alto)} de alto`],
          ["Carga", `Hasta ${segunVersion(f, (v) => v.ac)} kW en casa y ${segunVersion(f, (v) => v.dc)} kW de pico en carga rápida`],
          ...(bomba ? [["Bomba de calor", bomba] as [string, string]] : []),
        ],
        texto: `${f.nombre}: autonomía real, maletero, medidas, carga y qué accesorios le valen. Datos de EV Database.`,
        ruta: `/coches/${f.id}`,
      };
    }),
    ...DUELOS.map((d): Pin => {
      const [a, b] = [FICHA_POR_ID.get(d.a)!, FICHA_POR_ID.get(d.b)!];
      const filas = filasDuelo(a, b);
      return {
        id: `duelo-${slugDuelo(d)}`,
        tablero: "comparativas",
        titulo: `${nombreDuelo(d)}: ¿cuál elegir?`,
        puntos: [
          ...DEL_DUELO.flatMap((dato): [string, string][] => filas.filter((f) => f.dato === dato).map((f) => [dato, `${a.nombre}: ${f.a}. ${b.nombre}: ${f.b}`])),
          ["En corto", d.veredicto],
        ],
        texto: `${nombreDuelo(d)}. ${d.veredicto}`,
        ruta: `/coches/${slugDuelo(d)}`,
      };
    }),
    ...FICHAS_TOP.map((f): Pin => ({
      id: `cargador-${f.id}`,
      tablero: "carga",
      titulo: `Qué cargador y qué cable necesita el ${f.nombre}`,
      puntos: [
        ...respuestaCargador(f).map((t, i): [string, string] => [i ? "En la calle" : "En casa", t.replace(/^Para (casa|la calle), /, "").replace(/(?<=\.) Si haces pocos kilómetros.*$/, "").replace(/^./, (x) => x.toUpperCase())]),
        ["En una noche de 8 horas", kmPorNoche(f).slice(0, 3).map((n) => `${n.punto}: ${n.llena ? "batería llena" : `${n.km} km`}`).join(". ")],
      ],
      texto: `Cargador de pared, cable Tipo 2 y kilómetros por noche para el ${f.nombre}.`,
      ruta: rutaCargador(f.id),
    })),
    ...PROBLEMAS.map((p): Pin => ({
      id: `problemas-${p.id}`,
      tablero: "problemas",
      titulo: limpio(p.titulo),
      puntos: sueltos(p.claves.map(limpio)),
      texto: `${limpio(p.descripcion)} Consulta la fecha y las fuentes en la web.`,
      ruta: rutaProblemas(p.id),
    })),
    ...GUIAS.filter(sirve).map((g): Pin => ({
      id: g.slug,
      tablero: /carg|cable|wallbox/.test(g.slug) ? "carga" : "consejos",
      titulo: g.h1,
      sub: g.tituloLista,
      puntos: sueltos(g.comoElegir),
      texto: g.descripcion,
      ruta: `/guias/${g.slug}`,
    })),
  ];
}
