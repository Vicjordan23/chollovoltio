import type { PreguntaFrecuente } from "@/core";
import { chollosDeCategoria, primeros, type CholloOficial } from "@/datos/chollos";
import { PERDIDAS, potenciaReal, PUNTOS } from "@/lib/carga";
import { mayor, num, porVersion, type FichaCoche } from "@/lib/fichas";

/**
 * /coches/<modelo>/cargador (24/12/2026): qué cargador y qué cable necesita cada coche. Sale de la misma ficha
 * (`fichas-coches.json`) y de las cuentas de `carga.ts`; aquí no hay datos nuevos.
 */
export const rutaCargador = (id: string) => `/coches/${id}/cargador`;

/** Por debajo de 11 kW en alterna, estos coches cargan con una sola fase. */
export const esMono = (f: FichaCoche) => mayor(f).ac < 11;

const HORAS_NOCHE = 8;
const NOCHE = ["schuko", "mono16", "mono32", "tri16"].map((id) => PUNTOS.find((p) => p.id === id)!);

/** Kilómetros reales (EV Database) que se ganan en una noche de 8 horas, versión con más batería. Redondeado a 5 km. */
export function kmPorNoche(f: FichaCoche): { punto: string; km: number; llena: boolean }[] {
  const v = mayor(f);
  return NOCHE.map((p) => {
    const kwh = potenciaReal({ kwAC: v.ac, fases: esMono(f) ? 1 : 3 }, p) * HORAS_NOCHE * (1 - PERDIDAS);
    const llena = kwh >= v.kwh;
    return { punto: p.nombre, km: llena ? v.real : Math.round((kwh * v.real) / v.kwh / 5) * 5, llena };
  });
}

export function productosDeCarga(f: FichaCoche): { cables: CholloOficial[]; cargadores: CholloOficial[] } {
  const carga = chollosDeCategoria("carga");
  const cables = carga.filter((c) => /cable.{0,40}(tipo 2|veh[ií]culo)/i.test(c.titulo) && !/cargador coche|cargador veh|wallbox|bolsa|funda|adaptador|schuko/i.test(c.titulo));
  const es74 = (c: CholloOficial) => /7[,.]4 ?kw/i.test(c.titulo);
  return {
    cables: primeros(esMono(f) ? [...cables.filter(es74), ...cables.filter((c) => !es74(c))] : cables.filter((c) => !es74(c)), 6),
    cargadores: primeros(carga.filter((c) => /wallbox|cargador (de )?(coche|veh[ií]culo).{0,60}(kw|schuko|tipo 2)/i.test(c.titulo) && !/funda|bolsa|inal[aá]mbric/i.test(c.titulo)), 6),
  };
}

/** Respuesta corta de arriba. */
export function respuestaCargador(f: FichaCoche): string[] {
  const v = mayor(f);
  const noche = kmPorNoche(f);
  return esMono(f)
    ? [
        `Para casa, un cargador de pared monofásico de 7,4 kW: el ${f.nombre} admite ${num(v.ac)} kW con una sola fase y no aprovecha uno de 11 ni de 22 kW.`,
        `Para la calle, un cable Tipo 2 monofásico de 32 A. Si haces pocos kilómetros, un enchufe normal ya recupera unos ${noche[0]!.km} km por noche.`,
      ]
    : [
        `Para casa, un cargador de pared de 7,4 kW si tu instalación es monofásica, o de 11 kW si es trifásica. El ${f.nombre} no pasa de ${num(v.ac)} kW en corriente alterna, así que uno de 22 kW no lo acelera.`,
        `Para la calle, un cable Tipo 2 trifásico. Si haces pocos kilómetros, un enchufe normal ya recupera unos ${noche[0]!.km} km por noche.`,
      ];
}

export function preguntasCargador(f: FichaCoche): PreguntaFrecuente[] {
  const v = mayor(f);
  const mono = esMono(f);
  const n = f.nombre;
  return [
    { pregunta: `¿Qué tipo de conector usa el ${n}?`, respuesta: `Tipo 2 para casa y los postes normales, y CCS para la carga rápida. En CCS admite un pico de ${porVersion(f, (x) => x.dc, "kW")}. El cable de los cargadores rápidos va fijo al poste: no tienes que comprarlo.` },
    { pregunta: `¿Puedo cargar el ${n} en un enchufe normal?`, respuesta: "Sí, con un cargador portátil a 10 A. Son muchas horas seguidas, así que pide a un electricista que revise la línea y no uses alargadores ni regletas." },
    {
      pregunta: `¿Merece la pena un cargador de 22 kW para el ${n}?`,
      respuesta: mono ? `No. Carga con una sola fase, a ${num(v.ac)} kW como mucho. Con uno de 7,4 kW lo aprovechas entero.` : `No por este coche: se queda en ${num(v.ac)} kW. Un cable de 22 kW sí vale, y te servirá si cambias de coche.`,
    },
    { pregunta: "¿El cable lo pongo yo o lo trae el poste?", respuesta: "En la mayoría de postes normales lo pones tú. En casa depende: hay cargadores de pared con el cable fijo y otros solo con la toma." },
    {
      pregunta: "¿Cable de 5 o de 7 metros?",
      respuesta: `Mide desde el enchufe hasta la toma del coche y suma un metro. ${f.id === "byd-atto-3" ? "En el Atto 3 de 60,5 kWh la toma está en la aleta delantera derecha y en el Evo, en la trasera derecha" : `En el ${n} está en ${f.puerto.startsWith("morro") ? "el centro del morro" : `la ${f.puerto}`}`}.`,
    },
  ];
}
