import type { Kit, Pieza } from "@/lib/kits";

/** Kits de Chollo Voltio. La lógica común está en kits.ts. */

export const PAGINA_KITS = {
  titulo: "Kits de accesorios para tu coche eléctrico",
  h1: "Kits en un clic",
  descripcion: "Accesorios que se compran juntos para estrenar tu eléctrico, viajar, pasar el invierno o llevar al perro, en tu cesta de Amazon con un solo botón.",
  intro: "Elige tu coche o tu plan y tendrás la lista completa: quita lo que ya tengas y añade el resto a tu cesta de Amazon de una vez.",
};

const CARGA = { ruta: "/calculadora-carga-coche-electrico", texto: "Mira qué cable necesita tu coche y cuánto tarda en cargar" };

const V16: Pieza = { nombre: "Baliza V16 conectada", porque: "Obligatoria en España desde 2026 en lugar de los triángulos.", asins: ["B0G5P4LK9G", "B0FXMTMGS8"], busca: { categoria: "emergencia", titulo: "V16.*homologada" } };
const BOLSA: Pieza = { nombre: "Bolsa para el cable", porque: "El cable vuelve sucio y mojado: mejor aparte.", asins: ["B0F54S8JX7", "B0DXK9GLXP"], busca: { categoria: "accesorios-carga", titulo: "bolsa.*cable" } };
const INFLADOR: Pieza = { nombre: "Inflador a batería", porque: "Muchos eléctricos no traen rueda de repuesto.", asins: ["B0CS3B7MD8", "B0D3KM6T9T"], busca: { categoria: "infladores", titulo: "compresor|inflador" } };
const USB: Pieza = { nombre: "Cargador de mechero USB-C", porque: "Carga rápida para dos móviles.", asins: ["B0BVZFVH7Y", "B0CBVGZJPD"], busca: { categoria: "cargadores-usb", titulo: "mechero.*usb|usb.*mechero", sin: "inal[aá]mbric" } };
const MARTILLO: Pieza = { nombre: "Martillo rompecristales", porque: "Con cortacinturones. Llévalo a mano, no en el maletero.", asins: ["B073JCMTW2", "B09FTM2MQ2"], busca: { categoria: "seguridad", titulo: "martillo" } };
const ASPIRADOR: Pieza = { nombre: "Aspirador de mano", porque: "Sin cable, para migas, arena y pelos.", asins: ["B0HPLCQZSW", "B07SWXRZPX"], busca: { categoria: "aspiradores", titulo: "aspirador" } };

/** Kit a medida de un coche: productos elegidos a mano porque los nombres se parecen (Atto 3 y Atto 3 Evo, Seal y Seal U). */
function deCoche(id: string, coche: string, p: { alfombrillas?: string[]; pantalla?: string[]; consola?: string[]; maletero?: string[] }): Kit {
  const pieza = (nombre: string, porque: string, asins?: string[]): Pieza[] => (asins ? [{ nombre, porque, asins }] : []);
  return {
    slug: `estrenar-${id}`,
    icono: "🚗",
    nombre: `Estrenar el ${coche}`,
    titulo: `Kit para estrenar el ${coche}`,
    descripcion: `Alfombrillas, protector de pantalla y accesorios a medida del ${coche}, con bolsa para el cable y baliza V16, en tu cesta de Amazon con un botón.`,
    intro: `Lo que conviene poner en el ${coche} antes de que se ensucie o se raye, elegido entre los accesorios que nombran tu coche.`,
    ojo: ["Comprueba en la ficha de Amazon que el año y la versión son los de tu coche.", "Mira que las alfombrillas sean para volante a la izquierda y que enganchen en los anclajes del suelo."],
    piezas: [
      ...pieza("Alfombrillas", "Lo primero que se ensucia.", p.alfombrillas),
      ...pieza("Protector de pantalla", "Contra arañazos y huellas.", p.pantalla),
      ...pieza("Orden en la consola", "Para llaves, gafas y tarjetas.", p.consola),
      ...pieza("Protector de maletero", "Aguanta la compra y el cable mojado.", p.maletero),
      BOLSA,
      V16,
    ],
    utiles: [{ ruta: `/modelo/${id}`, texto: `Ver todos los accesorios del ${coche}` }, CARGA],
  };
}

export const KITS_WEB: Kit[] = [
  {
    slug: "estrenar-coche-electrico",
    icono: "⚡",
    nombre: "Estrenar un eléctrico",
    titulo: "Kit para estrenar un coche eléctrico",
    descripcion: "Cable Tipo 2, bolsa para guardarlo, inflador, baliza V16 y cargador USB: lo que se compra al estrenar un eléctrico, en tu cesta de Amazon.",
    intro: "Sirve para cualquier eléctrico con conector Tipo 2, el de los coches que se venden en Europa.",
    ojo: ["Antes de comprar el cable, mira si tu coche ya lo trae.", "Un cable de 22 kW vale también si tu coche carga a 7,4 u 11 kW: manda el coche."],
    piezas: [
      { nombre: "Cable Tipo 2", porque: "Para los puntos de la calle que no llevan cable.", asins: ["B0D2XT6K4K", "B0CKSG4G98"], busca: { categoria: "carga", titulo: "^(?=.*tipo 2)(?=.*22 ?kw)(?=.*modo 3)" } },
      BOLSA,
      INFLADOR,
      V16,
      USB,
      { ...MARTILLO, opcional: true },
    ],
    utiles: [CARGA],
  },
  deCoche("kia-ev3", "Kia EV3", { alfombrillas: ["B0GKNHMNTC", "B0GHDNSKC4"], pantalla: ["B0DXSVNKDN"], consola: ["B0F998CHDD", "B0G2Y737VP"], maletero: ["B0GHRH4PCZ"] }),
  deCoche("byd-dolphin-surf", "BYD Dolphin Surf", { alfombrillas: ["B0G43CQB1H", "B0HHT6886L"], pantalla: ["B0GRW3BWT4", "B0HC1Q6QQR"], consola: ["B0G7W96JVJ", "B0HJ5DWPZT"], maletero: ["B0G1HDQKJW", "B0H2J6ZWQK"] }),
  deCoche("renault-5-e-tech", "Renault 5 E-Tech", { alfombrillas: ["B0GVNHWZVN", "B0GVNFSJ2W"], pantalla: ["B0F9W7C74M", "B0HFW3Y3ZG"], consola: ["B0HMKYY8FJ", "B0HN7RX226"], maletero: ["B0FZTGD5R9"] }),
  deCoche("leapmotor-t03", "Leapmotor T03", { alfombrillas: ["B0G438YYNZ", "B0FQTRDB5Z"], pantalla: ["B0GXC2WTW8", "B0HGX72KK2"], consola: ["B0HD62NZYT"] }),
  deCoche("leapmotor-b10", "Leapmotor B10", { alfombrillas: ["B0H11VGSCR", "B0GDXZG76X"], pantalla: ["B0GR87KPFN"], consola: ["B0GKLRXNZF", "B0GKM7BLT2"], maletero: ["B0HW1MGS15", "B0FY5YHLTY"] }),
  deCoche("skoda-elroq", "Skoda Elroq", { alfombrillas: ["B0DJ9PJ59W", "B0FCSTQ5CQ"], pantalla: ["B0F4DFYYC9", "B0FNQCY8NL"], consola: ["B0FDFP5JB1", "B0G43KJX4H"], maletero: ["B0G66L3FCV"] }),
  deCoche("volkswagen-id-4", "Volkswagen ID.4", { alfombrillas: ["B09SBJGJ56", "B0CC2C4Y5V"], consola: ["B0BN6S17GN", "B0H717JG2B"], maletero: ["B0DBKLHPLM"] }),
  deCoche("volvo-ex30", "Volvo EX30", { alfombrillas: ["B0D67CZ3WB", "B0DK6FXP9P"], pantalla: ["B0DQWDBQH7", "B0D69N95S8"], consola: ["B0GZY3YT54", "B0HQYPTCHL"], maletero: ["B0DSQ3BLZW", "B0DF7TD8Z4"] }),
  {
    slug: "viaje-largo",
    icono: "🧳",
    nombre: "Viaje largo",
    titulo: "Kit para un viaje largo en coche eléctrico",
    descripcion: "Nevera de 12 V, organizador de asiento, inflador, cargador USB y baliza V16 para viajar en eléctrico, en tu cesta de Amazon con un botón.",
    intro: "Las paradas para cargar se llevan mejor con algo fresco, los móviles cargados y los niños entretenidos.",
    ojo: ["Una nevera de 12 V gasta poca batería, pero apágala si vas a dejar el coche parado muchas horas.", "Mira la presión de las ruedas en frío, antes de salir."],
    piezas: [
      { nombre: "Nevera de coche", porque: "Se enchufa al mechero.", asins: ["B0DM2728ZS", "B0F2FTTXLZ"], busca: { categoria: "neveras", titulo: "nevera.*12 ?v" } },
      { nombre: "Organizador de asiento", porque: "Con mesa plegable para los de atrás.", asins: ["B0H2PZ4WMW", "B0CM917FTQ"], busca: { categoria: "asiento", titulo: "organizador" } },
      INFLADOR,
      USB,
      V16,
      { ...MARTILLO, opcional: true },
    ],
    utiles: [CARGA],
  },
  {
    slug: "invierno",
    icono: "❄️",
    nombre: "Preparar el invierno",
    titulo: "Kit de invierno para el coche",
    descripcion: "Protector antihielo, inflador, baliza V16 y martillo de emergencia para los meses de frío, en tu cesta de Amazon con un botón.",
    intro: "Con frío bajan la autonomía y la presión de las ruedas. Esto te ahorra rascar el cristal y te cubre si te quedas parado.",
    ojo: ["Mide el parabrisas antes de elegir el protector.", "Calienta el coche mientras sigue enchufado: así no gastas batería."],
    piezas: [
      { nombre: "Protector antihielo", porque: "Se pone por la noche y te ahorra rascar.", asins: ["B0FR4DG5X1", "B0CHVPDXLZ"], busca: { categoria: "invierno", titulo: "parabrisas" } },
      { ...INFLADOR, porque: "La presión baja con el frío." },
      V16,
      MARTILLO,
    ],
  },
  {
    slug: "viajar-con-perro",
    icono: "🐶",
    nombre: "Llevar al perro",
    titulo: "Kit para llevar al perro en el coche",
    descripcion: "Funda para el asiento trasero, aspirador de mano y cepillos para que el perro viaje bien y el coche no lo sufra, en tu cesta de Amazon.",
    intro: "La funda evita arañazos y barro; el aspirador y los cepillos se llevan el pelo que queda.",
    ojo: ["La funda no sujeta al perro: necesita además arnés con cinturón, transportín o rejilla.", "Mide el asiento trasero antes de elegir la funda."],
    piezas: [
      { nombre: "Funda para el asiento", porque: "Impermeable y con laterales.", asins: ["B0CM371MZL", "B0B2W9SVHF"], busca: { categoria: "mascotas", titulo: "funda" } },
      ASPIRADOR,
      { nombre: "Cepillos de interior", porque: "Para el pelo pegado a la tapicería.", asins: ["B0H6W2RTQX", "B0HNSWX5GS"] },
    ],
  },
  {
    slug: "limpieza-interior",
    icono: "🧽",
    nombre: "Interior como nuevo",
    titulo: "Kit para limpiar el interior del coche",
    descripcion: "Aspirador de mano, cepillos, paños y limpiador de pantalla para dejar el interior del coche como nuevo, en tu cesta de Amazon.",
    intro: "Aspira primero, cepilla las rejillas y las costuras después, y deja la pantalla para el final.",
    ojo: ["Echa el líquido en el paño, nunca directo en la pantalla.", "Prueba cualquier producto en una zona que no se vea."],
    piezas: [
      ASPIRADOR,
      { nombre: "Kit de limpieza", porque: "Cepillos y paños en una bolsa.", asins: ["B0FL6V2M8R", "B0GGQX9BC4"], busca: { categoria: "limpieza", titulo: "kit limpieza" } },
      { nombre: "Limpiador de salpicadero y pantalla", porque: "Quita huellas y polvo.", asins: ["B0DQ1V9GJ5"] },
    ],
  },
];
