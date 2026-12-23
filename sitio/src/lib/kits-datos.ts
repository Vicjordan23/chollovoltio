import type { Kit, PiezaKit } from "@/lib/kits";

/** Kits de Chollo Voltio. La lógica común está en kits.ts. Solo productos que valen para cualquier coche eléctrico. */

export const META_KITS = {
  titulo: "Kits para el coche eléctrico: todo a la cesta en un clic",
  h1: "Kits para tu eléctrico en un clic",
  descripcion: "Emergencia, coche nuevo, viaje o limpieza: lo que hace falta para tu eléctrico, junto y con el total. Quita lo que ya tengas y a la cesta.",
  intro: "Todo lo de esta página vale para cualquier eléctrico. Desmarca lo que ya tengas, cambia lo que no te convenza y mándalo todo a la cesta de Amazon con un solo botón.",
};

const BALIZA: PiezaKit = { nombre: "Baliza V16 conectada", texto: "Obligatoria en España desde 2026. Comprueba que el modelo está en la lista de homologadas de la DGT.", categoria: "emergencia", buscar: "v16", sin: "pack de 2|2 unidades" };
const SOPORTE: PiezaKit = { nombre: "Soporte para el móvil", texto: "De rejilla o de ventosa. Mira antes qué forma tienen las rejillas de tu coche.", tipo: "soportes-movil", buscar: "soporte", sin: "\\bpara (deepal|xpeng|byd|kia|vw|volkswagen|leapmotor|mg|renault|volvo|bmw|tesla)|moto|bicicleta", maxEuros: 30 };
const CARGADOR_USB: PiezaKit = { nombre: "Cargador de mechero USB-C", texto: "Para cargar dos móviles a la vez sin ocupar los puertos del coche.", categoria: "cargadores-usb", buscar: "usb", maxEuros: 30 };

export const KITS: Kit[] = [
  {
    id: "emergencia",
    icono: "🚨",
    titulo: "Kit de emergencia",
    texto: "Muchos eléctricos no llevan rueda de repuesto, y la batería de 12 V también se queda sin carga. Con esto no dependes de la grúa para lo más corriente.",
    en: ["averia-y-emergencia"],
    piezas: [
      BALIZA,
      { nombre: "Inflador de ruedas", texto: "Para una rueda baja o un pinchazo lento. Los de batería no necesitan enchufe.", categoria: "infladores", buscar: "inflador|compresor", minEuros: 15, maxEuros: 70 },
      { nombre: "Arrancador de 12 V", texto: "Si se agota la batería pequeña, el coche no se enciende. Consulta en tu manual cómo conectarlo.", categoria: "arrancadores", buscar: "arrancador", sin: "compresor", maxEuros: 80 },
      { nombre: "Martillo rompecristales", texto: "Con cortacinturones. Déjalo al alcance de la mano, no en el maletero.", tipo: "martillos-emergencia", buscar: "martillo", opcional: true },
    ],
  },
  {
    id: "coche-nuevo",
    icono: "✨",
    titulo: "Kit para estrenar tu eléctrico",
    texto: "Lo que se echa en falta la primera semana. Mira primero qué trae tu coche: algunos ya incluyen el cable Tipo 2.",
    en: ["coche-nuevo", "cargar-en-casa"],
    piezas: [
      { nombre: "Cable Tipo 2", texto: "Para los puntos de carga de la calle sin cable propio. Uno de 32 A trifásico sirve en todos; tu coche cogerá lo que admita.", tipo: "cables-tipo-2", buscar: "cable de carga.*tipo 2", sin: "schuko|port[aá]til|adaptador|monof[aá]sico|alargador", minEuros: 60, maxEuros: 200 },
      { nombre: "Bolsa para el cable", texto: "El cable vuelve mojado y sucio: así no mancha el maletero.", tipo: "bolsas-cable-carga", buscar: "bolsa|funda", maxEuros: 25 },
      BALIZA,
      { ...SOPORTE, opcional: true },
    ],
  },
  {
    id: "viaje",
    icono: "🧳",
    titulo: "Kit para viajes largos",
    texto: "Las paradas para cargar se llevan mejor con comida fría, el móvil a la vista y el maletero en orden.",
    en: ["viajes-largos"],
    piezas: [
      { nombre: "Nevera de 12 V", texto: "Las más baratas solo enfrían unos 20 °C por debajo de la temperatura del coche. Para congelar hace falta una de compresor.", categoria: "neveras", buscar: "nevera", minEuros: 40, maxEuros: 160 },
      SOPORTE,
      CARGADOR_USB,
      { nombre: "Organizador de maletero", texto: "Plegable, para que nada ruede en las curvas.", tipo: "maletero", buscar: "organizador.*maletero", sin: "\\bpara (deepal|xpeng|byd|kia|vw|volkswagen|leapmotor|mg|renault|volvo|bmw|tesla)", maxEuros: 30, opcional: true },
    ],
  },
  {
    id: "limpieza",
    icono: "🧽",
    titulo: "Kit para limpiar el coche",
    texto: "Lo básico para tenerlo limpio por dentro y por fuera sin pasar por el túnel de lavado.",
    en: ["limpiar-el-coche"],
    piezas: [
      { nombre: "Aspirador de mano", texto: "Sin cable. La potencia que anuncian es la máxima, con la batería llena.", categoria: "aspiradores", buscar: "aspirador", maxEuros: 60 },
      { nombre: "Kit de lavado", texto: "Con guante y paños de microfibra: una esponja normal raya la pintura.", tipo: "limpieza-coche", buscar: "(kit|set) limpieza", maxEuros: 40 },
      { nombre: "Limpiador o cepillos de interior", texto: "Para rejillas, salpicadero y pantalla.", tipo: "limpieza-coche", buscar: "salpicadero|cepillos? .*(detalle|interior)|cepillo limpieza coche interior", sin: "kit limpieza|kit de limpieza", maxEuros: 25, opcional: true },
    ],
  },
  {
    id: "perro",
    icono: "🐕",
    titulo: "Kit para viajar con perro",
    texto: "La funda evita los pelos y los arañazos; para la seguridad, el perro debe ir además sujeto con arnés, transportín o rejilla.",
    en: ["perro-y-ninos"],
    piezas: [
      { nombre: "Funda para el asiento trasero", texto: "Impermeable y con hueco para los cinturones.", categoria: "mascotas", buscar: "perro|mascota", maxEuros: 45 },
      { nombre: "Aspirador de mano", texto: "Para los pelos que se escapan.", categoria: "aspiradores", buscar: "aspirador", maxEuros: 60 },
    ],
  },
];
