import type { PreguntaFrecuente } from "@/core";
import datos from "@/datos/fichas-coches.json";
import top from "@/datos/coches-top.json";

/**
 * Fichas de los coches (23/12/2026): lo que la gente busca de cada eléctrico (maletero, medidas, autonomía, bomba de calor…)
 * y qué accesorios le valen por ello. Los datos salen de `datos/fichas-coches.json` (EV Database); aquí solo se cuentan.
 * `null` = la fuente no lo da: esa fila o pregunta no se pinta, nunca se rellena a ojo.
 */
export interface VersionCoche {
  nombre: string;
  kwh: number;
  /** Autonomía real estimada por EV Database (mixta) y homologada WLTP máxima. */
  real: number;
  wltp: number;
  /** Con -10 °C y calefacción, estimadas por EV Database. */
  frioAutopista: number | null;
  mixtoFrio: number | null;
  ac: number;
  dc: number;
  peso: number;
  remolque: number | null;
  bomba: string | null;
  acel: number;
  maletero: number;
  maleteroMax: number | null;
  frunk: number | null;
  quimica: string | null;
}

export interface FichaCoche {
  id: string;
  nombre: string;
  largo: number;
  ancho: number;
  anchoEspejos: number | null;
  alto: number;
  batalla: number;
  plazas: number;
  isofix: number | null;
  railes: boolean | null;
  techoKg: number | null;
  puerto: string;
  v2l: boolean;
  v2lAdaptador: boolean;
  garantia: number[] | null;
  /** Cargador de a bordo opcional (kW en alterna), si la fuente dice que en algunos países es de serie y en otros no. */
  acOpcional?: number;
  /** Cuántas versiones más se venden y no están en `versiones`. */
  otras?: number;
  versiones: VersionCoche[];
}

export const FUENTE_FICHAS = { nombre: "EV Database", url: datos.url, fecha: "23 y el 29 de diciembre de 2026" };

const PUESTO = new Map(top.modelos.map((m) => [m.id, m.puesto]));

/** De más a menos vendido en España en 2026. */
export const FICHAS: FichaCoche[] = [...(datos.coches as FichaCoche[])].sort((a, b) => (PUESTO.get(a.id) ?? 99) - (PUESTO.get(b.id) ?? 99));
/** Los que están entre los más vendidos (coches-top.json). Solo estos llevan página de cargador: en el resto sería casi repetida. */
export const FICHAS_TOP = FICHAS.filter((f) => PUESTO.has(f.id));
export const esTop = (f: FichaCoche) => PUESTO.has(f.id);
export const FICHA_POR_ID = new Map(FICHAS.map((f) => [f.id, f]));

export const num = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1, useGrouping: n >= 10000 ? "always" : false });
const lista = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l.at(-1)}`);

const unicos = (l: number[]) => [...new Set(l)].sort((a, b) => a - b);

/** «308», «400 o 450» o, con tres valores, «190 a 270». */
export function segunVersion(f: FichaCoche, dato: (v: VersionCoche) => number | null): string | null {
  const l = f.versiones.map(dato);
  if (l.some((x) => x === null)) return null;
  const u = unicos(l as number[]);
  return u.length > 2 ? `${num(u[0]!)} a ${num(u.at(-1)!)}` : u.map(num).join(" o ");
}

/** Lo mismo diciendo a qué versión corresponde cada número, si no son iguales. */
export function porVersion(f: FichaCoche, dato: (v: VersionCoche) => number | null, unidad: string): string | null {
  const l = f.versiones.flatMap((v) => (dato(v) === null ? [] : [{ v, n: dato(v)! }]));
  if (l.length === 0) return null;
  if (l.length === f.versiones.length && new Set(l.map((x) => x.n)).size === 1) return `${num(l[0]!.n)} ${unidad}`;
  const grupos = new Map<number, string[]>();
  for (const { v, n } of l) grupos.set(n, [...(grupos.get(n) ?? []), v.nombre]);
  return lista([...grupos].map(([n, nombres]) => `${num(n)} ${unidad} (${lista(nombres)})`));
}

/** La versión con más batería: es la que se compara y la que sale en la tabla general. */
export const mayor = (f: FichaCoche) => f.versiones.reduce((a, b) => (b.kwh > a.kwh ? b : a));
export const maleteroMayor = (f: FichaCoche) => Math.max(...f.versiones.map((v) => v.maletero));

/** Puesto por maletero entre todos (1 = el más grande; los empates comparten puesto). */
export const puestoMaletero = (f: FichaCoche) => 1 + FICHAS.filter((o) => maleteroMayor(o) > maleteroMayor(f)).length;

export function textoBomba(f: FichaCoche): string | null {
  if (f.versiones.some((v) => !v.bomba)) return null;
  const con = (b: string) => f.versiones.filter((v) => v.bomba === b).map((v) => v.nombre);
  if (con("serie").length === f.versiones.length) return "Sí, de serie";
  if (con("no").length === f.versiones.length) return "No";
  if (con("opcional").length === f.versiones.length) return "Opcional, según versión y país";
  return lista([...con("serie").map((n) => `sí en ${n}`), ...con("opcional").map((n) => `opcional en ${n}`), ...con("no").map((n) => `no en ${n}`)]).replace(/^./, (x) => x.toUpperCase());
}

/** Consejos de compra que se deducen de la ficha del coche. */
export interface Consejo {
  icono: string;
  titulo: string;
  texto: string;
  ruta?: string;
  enlace?: string;
}

export function consejosDe(f: FichaCoche): Consejo[] {
  const v = mayor(f);
  const mono = v.ac < 11;
  const delante = !f.puerto.includes("trasera");
  const dosTomas = f.id === "byd-atto-3";
  const salida: Consejo[] = [
    {
      icono: "🔌",
      titulo: mono && !f.acOpcional ? "Cable Tipo 2 monofásico de 32 A" : "Cable Tipo 2 trifásico",
      texto: f.acOpcional
        ? `Mira qué cargador de a bordo lleva tu unidad: el normal admite ${num(v.ac)} kW y hay uno opcional de ${num(f.acOpcional)} kW. Con un cable trifásico aciertas en los dos casos.`
        : v.ac > 11
        ? `Admite hasta ${num(v.ac)} kW en corriente alterna. Para llegar ahí necesitas un punto trifásico y un cable trifásico de 32 A (22 kW); con uno de 16 A te quedas en 11 kW.`
        : mono
        ? `Carga como mucho a ${num(v.ac)} kW en corriente alterna y con una sola fase. Un cable trifásico de 22 kW funciona, pero no lo hace cargar más rápido.`
        : "Admite 11 kW en corriente alterna. Con un cable trifásico de 16 A (11 kW) ya sacas todo; uno de 32 A (22 kW) también vale, pero no lo hace cargar más rápido.",
      ruta: "/guias/cable-tipo-2-cual-comprar",
      enlace: "Cómo elegir el cable",
    },
    {
      icono: "📏",
      titulo: dosTomas ? "Mira dónde está la toma de tu versión" : `Toma en ${f.puerto.startsWith("morro") ? "el morro" : `la ${f.puerto}`}`,
      texto: dosTomas
        ? "En el Atto 3 de 60,5 kWh está en la aleta delantera derecha y en el Evo, en la trasera derecha. Mide desde tu enchufe antes de elegir el largo del cable."
        : delante
          ? "En un poste con el cable corto te conviene aparcar de frente. En tu plaza, mide desde el enchufe hasta el morro antes de elegir un cable de 5 o de 7 metros."
          : "En un poste con el cable corto te conviene aparcar marcha atrás. En tu plaza, mide desde el enchufe hasta la parte de atrás antes de elegir un cable de 5 o de 7 metros.",
    },
  ];
  if (f.v2l && f.v2lAdaptador)
    salida.push({ icono: "☕", titulo: "Puede dar corriente (V2L)", texto: "Con un adaptador en la toma de carga puedes enchufar una nevera o una cafetera. Tiene que decir que es compatible con tu marca: no vale uno cualquiera.", ruta: "/guias/v2l-coche-electrico-adaptador", enlace: "Qué adaptador V2L necesitas" });
  if (!f.v2l) salida.push({ icono: "🚫", titulo: "No compres un adaptador V2L", texto: `Según ${FUENTE_FICHAS.nombre}, este coche no da corriente hacia fuera, así que el adaptador no te serviría.` });
  if (f.versiones.every((x) => x.bomba === "no"))
    salida.push({ icono: "❄️", titulo: "Sin bomba de calor", texto: "La calefacción gasta más batería en invierno. Calentar el coche mientras sigue enchufado y tapar el parabrisas por la noche ayuda a salir con más autonomía.", ruta: "/guias/coche-electrico-en-invierno", enlace: "Consejos para el invierno" });
  const m = maleteroMayor(f);
  salida.push(
    m < 350
      ? { icono: "🧳", titulo: `Maletero de ${num(m)} litros: aprovecha el hueco`, texto: "Es de los justos. Un organizador plegable y una bolsa para el cable evitan que todo vaya suelto y se recogen cuando necesitas el espacio.", ruta: "/categoria/maletero", enlace: "Organizar el maletero" }
      : { icono: "🧳", titulo: `Maletero de ${num(m)} litros`, texto: "Cabe el equipaje de una familia. Una bandeja a medida lo protege, y un organizador evita que la compra se mueva.", ruta: "/categoria/maletero", enlace: "Organizar el maletero" },
  );
  return salida;
}

/** Preguntas que la gente escribe en Google sobre cada coche, contestadas con su ficha. */
export function preguntasDe(f: FichaCoche): PreguntaFrecuente[] {
  const v = mayor(f);
  const n = f.nombre;
  const p: PreguntaFrecuente[] = [];
  const max = porVersion(f, (x) => x.maleteroMax, "litros");
  const frunk = f.versiones.every((x) => x.frunk !== null) ? Math.max(...f.versiones.map((x) => x.frunk!)) : null;
  p.push({
    pregunta: `¿Cuántos litros tiene el maletero del ${n}?`,
    respuesta: `${porVersion(f, (x) => x.maletero, "litros")}.${max ? ` Con los asientos traseros abatidos llega a ${max}.` : ""}${frunk === null ? "" : frunk === 0 ? " No tiene maletero delantero (frunk)." : ` Además tiene un maletero delantero (frunk) de ${porVersion(f, (x) => x.frunk || null, "litros")}.`}`,
  });
  p.push({
    pregunta: `¿Cuánto mide el ${n}?`,
    respuesta: `Mide ${num(f.largo)} cm de largo, ${num(f.ancho)} cm de ancho sin espejos${f.anchoEspejos ? ` (${num(f.anchoEspejos)} cm con ellos)` : ""} y ${num(f.alto)} cm de alto. En una plaza de 220 cm de ancho te quedan unos ${Math.round((220 - f.ancho) / 2)} cm por cada lado si lo dejas centrado.`,
  });
  const frio = f.versiones.every((x) => x.frioAutopista !== null) ? porVersion(f, (x) => x.frioAutopista, "km") : null;
  p.push({
    pregunta: `¿Qué autonomía real tiene el ${n}?`,
    respuesta: `${FUENTE_FICHAS.nombre} estima ${porVersion(f, (x) => x.real, "km")} de uso mixto, frente a los ${porVersion(f, (x) => x.wltp, "km")} homologados (WLTP).${frio ? ` En autopista, con 10 grados bajo cero y calefacción, baja a unos ${frio}.` : ""}`,
  });
  const bomba = textoBomba(f);
  if (bomba) p.push({ pregunta: `¿El ${n} tiene bomba de calor?`, respuesta: `${bomba}. La bomba de calor gasta menos batería que una resistencia para calentar el habitáculo.${bomba.startsWith("Sí, de") || bomba === "No" ? "" : " Confírmalo en la ficha de tu unidad."}` });
  if (f.id === "cupra-raval")
    p.push({ pregunta: `¿Se pueden poner barras de techo al ${n}?`, respuesta: "Depende de la versión: la fuente da 75 kg de carga en el techo para la de 211 CV y ninguna para la de 135 CV. Compruébalo en el manual antes de comprarlas." });
  else if (f.techoKg !== null)
    p.push({
      pregunta: `¿Se pueden poner barras de techo al ${n}?`,
      respuesta:
        f.techoKg === 0
          ? `La ficha que hemos consultado no le da carga de techo (0 kg). Antes de comprar barras o un cofre, mira en el manual si tu versión los admite.`
          : `La carga máxima en el techo es de ${f.techoKg} kg, contando las barras.${f.railes ? " Tiene raíles, así que busca barras para raíl." : f.railes === false ? " No tiene raíles, así que hacen falta barras específicas para este modelo." : ""}`,
    });
  p.push({
    pregunta: `¿Qué cable de carga necesita el ${n}?`,
    respuesta: `Un cable Tipo 2 para postes y wallbox con toma. Carga hasta a ${num(v.ac)} kW en corriente alterna${f.acOpcional ? `, o a ${num(f.acOpcional)} kW con el cargador de a bordo opcional: con un cable trifásico aciertas en los dos casos` : v.ac < 11 ? " con una sola fase, así que basta uno monofásico de 32 A" : ", y para llegar ahí hace falta un punto trifásico y un cable trifásico"}. En carga rápida usa CCS y admite ${porVersion(f, (x) => x.dc, "kW")} de pico.`,
  });
  p.push({
    pregunta: `¿El ${n} tiene V2L?`,
    respuesta: f.v2l
      ? `Sí, según ${FUENTE_FICHAS.nombre}.${f.v2lAdaptador ? " Hace falta un adaptador que se conecta en la toma de carga y que indique compatibilidad con la marca." : " Consulta en el manual qué toma o adaptador usa tu versión."}`
      : `No, según ${FUENTE_FICHAS.nombre}. Un adaptador V2L no le serviría.`,
  });
  if (f.isofix)
    p.push({ pregunta: `¿Cuántas plazas y anclajes ISOFIX tiene el ${n}?`, respuesta: `Tiene ${f.plazas} plazas y ISOFIX en ${f.isofix} asientos.` });
  if (f.versiones.every((x) => x.remolque !== null)) {
    const nada = f.versiones.every((x) => x.remolque === 0);
    p.push({ pregunta: `¿Puede llevar remolque el ${n}?`, respuesta: nada ? "La ficha consultada no le da capacidad de remolque (0 kg). Pregunta al concesionario antes de montar una bola, aunque sea para un portabicicletas." : `Con freno puede remolcar ${porVersion(f, (x) => x.remolque, "kg")}.` });
  }
  if (f.garantia) p.push({
    pregunta: `¿Qué garantía tiene la batería del ${n}?`,
    respuesta: `${f.garantia[0]} años o ${num(f.garantia[1]!)} km, lo que llegue antes. Las condiciones exactas están en el contrato de la marca.`,
  });
  return p;
}
