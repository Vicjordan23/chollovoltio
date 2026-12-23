import { FICHA_POR_ID, mayor, maleteroMayor, num, type FichaCoche } from "./fichas";

/**
 * Comparativas entre coches (23/12/2026): solo parejas que salen en el autocompletado de Google
 * (datos/busquedas-google.json). El veredicto está escrito a mano a partir de las dos fichas: si cambia un dato, revísalo.
 */
export interface Duelo {
  a: string;
  b: string;
  veredicto: string;
}

export const DUELOS: Duelo[] = [
  { a: "byd-dolphin-surf", b: "renault-5-e-tech", veredicto: "El Dolphin Surf es más estrecho y se aparca mejor, pero es de cuatro plazas y no tiene bomba de calor. El Renault 5 da cinco plazas, más autonomía con la batería grande y bomba de calor de serie. En maletero están casi igual." },
  { a: "byd-dolphin-surf", b: "geely-e2", veredicto: "El Geely E2 es algo más largo y a cambio da cinco plazas, más maletero y un hueco delantero. El Dolphin Surf gana en la carga en postes: admite 11 kW en trifásico y el E2 se queda en 6,6 kW. Ninguno de los dos tiene bomba de calor." },
  { a: "byd-dolphin-surf", b: "citroen-e-c3", veredicto: "Miden y cargan equipaje casi lo mismo. El ë-C3 tiene cinco plazas y raíles en el techo; el Dolphin Surf tiene cuatro, pero puede dar corriente a otros aparatos (V2L) y carga más rápido en un punto trifásico." },
  { a: "leapmotor-t03", b: "byd-dolphin-surf", veredicto: "El T03 es el más corto y el que mejor cabe en cualquier hueco, con 210 litros de maletero. El Dolphin Surf es la opción si sales a menudo de la ciudad: con la batería de 43,2 kWh llega más lejos, y tiene casi 100 litros más de maletero." },
  { a: "kia-ev3", b: "byd-atto-2", veredicto: "Miden prácticamente lo mismo de largo. El EV3 Long Range llega bastante más lejos con una carga; el Atto 2 trae la bomba de calor de serie y tiene ISOFIX en tres asientos. En maletero, el EV3 y el Atto 2 de 64,8 kWh están casi empatados." },
  { a: "byd-atto-2", b: "byd-atto-3", veredicto: "El Atto 3 es unos 15 cm más largo. Si comparas las versiones con más batería, el Atto 3 Evo gana en autonomía, en carga rápida y en peso de remolque. El Atto 2 compensa si aparcas en la calle o en una plaza justa." },
  { a: "leapmotor-b10", b: "byd-atto-2", veredicto: "El B10 es unos 20 cm más largo y tiene una batería algo mayor; el Atto 2 es más corto y en su versión de 64,8 kWh tiene más maletero con los asientos puestos. Los dos llevan bomba de calor de serie y V2L." },
  { a: "kia-ev3", b: "skoda-elroq", veredicto: "Con sus baterías grandes hacen casi los mismos kilómetros. El Elroq es más largo, tiene algo más de maletero, ISOFIX en tres asientos y remolca más. El EV3 es más corto y más fácil de aparcar." },
  { a: "kia-ev2", b: "kia-ev3", veredicto: "El EV2 es 24 cm más corto: es el de ciudad. El EV3 tiene unos 100 litros más de maletero y en su versión Long Range llega bastante más lejos. En los dos, la bomba de calor depende de la versión." },
  { a: "kia-ev3", b: "byd-atto-3", veredicto: "El EV3 Long Range hace más kilómetros por carga y es más corto. El Atto 3 Evo admite bastante más potencia en carga rápida, tiene un maletero delantero de 101 litros y trae la bomba de calor de serie." },
  { a: "kia-ev3", b: "toyota-c-hr", veredicto: "Con la batería grande están cerca en autonomía. El Toyota es más largo y aun así tiene menos maletero; a cambio trae la bomba de calor de serie y una garantía de batería más larga. El EV3 tiene raíles en el techo." },
  { a: "leapmotor-b10", b: "leapmotor-b05", veredicto: "Comparten distancia entre ejes, así que la diferencia está arriba y atrás: el B10 es más alto y tiene más maletero, y el B05 es más bajo y llega un poco más lejos con una batería parecida. Si remolcas algo, el B05 queda descartado." },
  { a: "deepal-s05", b: "xpeng-g6", veredicto: "El G6 es más grande y destaca en carga rápida: admite más del doble de potencia de pico que el S05. El Deepal responde con un maletero delantero de 159 litros e ISOFIX en tres asientos, y ocupa 16 cm menos." },
  { a: "deepal-s05", b: "leapmotor-b10", veredicto: "El S05 suma más espacio de carga si cuentas su maletero delantero de 159 litros y puede remolcar 1.600 kg. El B10 es unos 8 cm más corto y admite carga en el techo, algo que la ficha del S05 no recoge." },
  { a: "geely-e2", b: "leapmotor-b05", veredicto: "El E2 es casi 30 cm más corto y aun así tiene más maletero, además de un hueco delantero. El B05 llega más lejos, carga más rápido en cualquier punto y trae bomba de calor de serie." },
  { a: "cupra-raval", b: "renault-5-e-tech", veredicto: "El Raval tiene unos 115 litros más de maletero y mide solo 12 cm más. En autonomía están empatados con la batería grande. El Renault 5 trae la bomba de calor de serie; en el Raval es opcional." },
  { a: "byd-atto-3", b: "leapmotor-b10", veredicto: "El Atto 3 Evo gana en autonomía, carga rápida y maletero con los asientos puestos. El B10 tiene más hueco con los asientos abatidos. Si miras un Atto 3 de 60,5 kWh, las diferencias se reducen mucho." },
  { a: "volvo-ex30", b: "kia-ev3", veredicto: "El EX30 es más corto y acelera más; el EV3 da unos 140 litros más de maletero y más autonomía con la batería grande. Si llevas familia y equipaje, el EV3 encaja mejor." },
];

export const slugDuelo = (d: Duelo) => `${d.a}-vs-${d.b}`;
export const DUELO_POR_SLUG = new Map(DUELOS.map((d) => [slugDuelo(d), d]));
export const duelosDe = (id: string) => DUELOS.filter((d) => d.a === id || d.b === id);
export const nombreDuelo = (d: Duelo) => `${FICHA_POR_ID.get(d.a)!.nombre} o ${FICHA_POR_ID.get(d.b)!.nombre}`;

export interface FilaDuelo {
  dato: string;
  a: string;
  b: string;
  /** Quién sale mejor, solo cuando «más» o «menos» es claramente mejor. */
  gana?: "a" | "b";
}

/** Filas de la tabla: siempre la versión con más batería de cada uno. */
export function filasDuelo(x: FichaCoche, y: FichaCoche): FilaDuelo[] {
  const [v, w] = [mayor(x), mayor(y)];
  const filas: FilaDuelo[] = [];
  const fila = (dato: string, a: number | null, b: number | null, unidad: string, mejor?: "mas" | "menos") => {
    if (a === null || b === null) return;
    filas.push({ dato, a: `${num(a)} ${unidad}`, b: `${num(b)} ${unidad}`, gana: !mejor || a === b ? undefined : a > b === (mejor === "mas") ? "a" : "b" });
  };
  fila("Autonomía real estimada", v.real, w.real, "km", "mas");
  fila("Autonomía homologada (WLTP)", v.wltp, w.wltp, "km", "mas");
  fila("Autopista con mucho frío", v.frioAutopista, w.frioAutopista, "km", "mas");
  fila("Batería útil", v.kwh, w.kwh, "kWh");
  fila("Maletero", v.maletero, w.maletero, "litros", "mas");
  fila("Maletero con asientos abatidos", v.maleteroMax, w.maleteroMax, "litros", "mas");
  fila("Maletero delantero", v.frunk, w.frunk, "litros", "mas");
  fila("Largo", x.largo, y.largo, "cm");
  fila("Ancho sin espejos", x.ancho, y.ancho, "cm");
  fila("Alto", x.alto, y.alto, "cm");
  fila("Plazas", x.plazas, y.plazas, "", "mas");
  fila("Carga en alterna", v.ac, w.ac, "kW", "mas");
  fila("Carga rápida, pico", v.dc, w.dc, "kW", "mas");
  fila("Remolque con freno", v.remolque, w.remolque, "kg", "mas");
  const si = (t: boolean) => (t ? "Sí" : "No");
  filas.push({ dato: "Da corriente (V2L)", a: si(x.v2l), b: si(y.v2l), gana: x.v2l === y.v2l ? undefined : x.v2l ? "a" : "b" });
  const bomba: Record<string, string> = { serie: "De serie", opcional: "Opcional", no: "No" };
  if (v.bomba && w.bomba) filas.push({ dato: "Bomba de calor", a: bomba[v.bomba]!, b: bomba[w.bomba]! });
  return filas;
}

export { maleteroMayor };
