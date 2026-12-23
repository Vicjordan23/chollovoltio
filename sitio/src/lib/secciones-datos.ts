import { MODELOS_WEB } from "@/core";
import { COMPARATIVAS } from "@/lib/comparativas";
import type { EntradaMenu, SeccionWeb } from "@/lib/secciones";
import { TELEGRAM } from "@/lib/telegram";

/** Secciones y menú de Chollo Voltio. La lógica común está en secciones.ts. */

export const TITULO_SECCIONES = "¿Qué necesitas hoy?";

/** Icono y color de cada grupo de comparativas en la portada. */
export const ASPECTO_GRUPO: Record<string, { icono: string; color: string }> = {
  Carga: { icono: "🔌", color: "#1f5fae" },
  Interior: { icono: "💺", color: "#5b3a8c" },
  "Maletero y limpieza": { icono: "🧳", color: "#0f6b63" },
  Seguridad: { icono: "🚨", color: "#a8261c" },
  Viaje: { icono: "🧊", color: "#1b6b8f" },
};

const CALCULADORA = { ruta: "/calculadora-carga-coche-electrico", texto: "Calcula cuánto tarda y cuánto cuesta cargar tu coche" };

export const SECCIONES: SeccionWeb[] = [
  {
    slug: "cargar-en-casa",
    icono: "🏠",
    nombre: "Cargar en casa",
    titulo: "Cargar el coche eléctrico en casa: qué necesitas",
    h1: "Cargar el coche en casa",
    descripcion: "Cargadores portátiles, wallbox, cables Tipo 2 y bolsas para cargar tu eléctrico en casa, con su precio en Amazon.es y qué comprobar antes.",
    intro: [
      "Hay dos caminos: un cargador portátil que se enchufa a una toma normal o un cargador de pared (wallbox) con su propia línea. El primero sirve para pocos kilómetros al día o para salir del paso; el segundo carga más rápido y es lo cómodo si usas el coche a diario.",
    ],
    consejos: [
      "Mira la potencia que admite tu coche en alterna: pagar por más no lo hace cargar antes.",
      "La línea del wallbox la tiene que instalar un electricista autorizado.",
      "En un enchufe normal, sin alargadores ni ladrones: son muchas horas seguidas de consumo.",
    ],
    utiles: [CALCULADORA],
    bloques: [
      { icono: "⚡", titulo: "Cargadores portátiles y wallbox", categoria: "carga", buscar: "cargador|wallbox|port[aá]til", comparativa: "cables-tipo-2" },
      { icono: "🔌", titulo: "Cables Tipo 2", categoria: "carga", buscar: "cable", sin: "adaptador|bolsa|funda|wallbox|soporte|schuko", texto: "Para un wallbox sin manguera y para los postes públicos de alterna. Mide la distancia del coche a la toma antes de elegir los metros.", comparativa: "cables-tipo-2" },
      { icono: "🧳", titulo: "Guardar el cable", categoria: "accesorios-carga", comparativa: "bolsas-cable-carga" },
    ],
    guias: ["cargar-coche-electrico-en-enchufe-normal", "cargador-portatil-coche-electrico-cual-comprar", "wallbox-cargador-de-pared-cual-comprar", "cuanto-cuesta-cargar-coche-electrico-en-casa", "cuanto-tarda-en-cargar-un-coche-electrico", "robo-cable-de-carga-coche-electrico"],
  },
  {
    slug: "viajes-largos",
    icono: "🛣️",
    nombre: "Viajes largos",
    titulo: "Accesorios para viajar en coche eléctrico",
    h1: "Viajes largos en eléctrico",
    descripcion: "Neveras, soportes de móvil, cargadores USB-C y organizadores para viajar en coche eléctrico, con el precio de Amazon.es y consejos para la ruta.",
    intro: ["En un viaje largo el coche para a cargar, así que se agradece tener a mano comida fría, el móvil cargado y el maletero ordenado. Aquí está lo que más se usa en ruta, con su precio de hoy."],
    consejos: [
      "Lleva tu cable Tipo 2: muchos postes de alterna de hoteles y aparcamientos no traen manguera.",
      "Los cargadores rápidos de carretera sí llevan su propio cable.",
      "Revisa la presión de las ruedas antes de salir: con poca presión el coche gasta más.",
    ],
    utiles: [CALCULADORA],
    bloques: [
      { icono: "🧊", titulo: "Neveras para el coche", categoria: "neveras", texto: "Las de compresor enfrían aunque haga calor; las termoeléctricas pesan menos y bajan unos grados respecto a la temperatura de fuera.", comparativa: "neveras-coche" },
      { icono: "📲", titulo: "Soportes para el móvil", categoria: "soportes", comparativa: "soportes-movil" },
      { icono: "⚡", titulo: "Cargadores USB-C", categoria: "cargadores-usb", buscar: "cargador", sin: "portavasos|cubierta|inal[aá]mbric|wireless", comparativa: "cargadores-usb-coche" },
      { icono: "🎒", titulo: "Orden en los asientos", categoria: "asiento", comparativa: "organizadores-asiento" },
      { icono: "🔌", titulo: "Cables para cargar fuera", categoria: "carga", buscar: "cable", sin: "adaptador|bolsa|funda|wallbox|soporte|schuko", comparativa: "cables-tipo-2" },
    ],
    guias: ["viaje-semana-santa-coche-electrico", "organizar-maletero-coche-electrico", "v2l-coche-electrico-adaptador", "presion-neumaticos-coche-electrico", "cable-tipo-2-cual-comprar"],
  },
  {
    slug: "averia-y-emergencia",
    icono: "🚨",
    nombre: "Avería y emergencia",
    titulo: "Kit de emergencia para coche eléctrico",
    h1: "Avería y emergencia",
    descripcion: "Balizas V16 conectadas, infladores, arrancadores de 12 V y martillos rompecristales para llevar en tu eléctrico, con su precio en Amazon.es.",
    intro: ["Muchos eléctricos no traen rueda de repuesto y casi todos llevan una batería de 12 V que también se puede agotar. Con una baliza, un inflador y un arrancador resuelves los sustos más habituales."],
    consejos: [
      "La baliza V16 tiene que ser conectada y estar en la lista de modelos certificados de la DGT.",
      "Guárdala en la guantera, no en el maletero: se coloca sin bajarte del coche.",
      "Un arrancador sirve para la batería de 12 V, nunca para la de tracción.",
    ],
    utiles: [],
    bloques: [
      { icono: "🚨", titulo: "Balizas V16 conectadas", categoria: "emergencia", comparativa: "balizas-v16" },
      { icono: "🛞", titulo: "Infladores de ruedas", categoria: "infladores", comparativa: "infladores-neumaticos" },
      { icono: "🔋", titulo: "Arrancadores de 12 V", categoria: "arrancadores", comparativa: "arrancadores-bateria" },
      { icono: "🔨", titulo: "Martillos de emergencia", categoria: "seguridad", comparativa: "martillos-emergencia" },
    ],
    guias: ["kit-emergencia-coche-electrico", "baliza-v16-obligatoria", "pinchazo-coche-electrico-sin-rueda-de-repuesto", "arrancar-coche-electrico-bateria-12v", "baliza-v16-techo-de-cristal", "baliza-v16-pilas-o-bateria"],
  },
  {
    slug: "invierno",
    icono: "❄️",
    nombre: "Frío e invierno",
    titulo: "Accesorios de invierno para coche eléctrico",
    h1: "Frío e invierno",
    descripcion: "Cubre parabrisas antihielo, infladores, arrancadores y alfombrillas para pasar el invierno con tu coche eléctrico, con el precio de Amazon.es.",
    intro: ["Con frío la autonomía baja, las ruedas pierden presión y el parabrisas amanece helado. Son tres cosas que se arreglan con poco dinero."],
    consejos: [
      "Calienta el habitáculo con el coche todavía enchufado: así ese gasto no sale de la batería.",
      "No eches agua caliente al cristal helado: puede romperlo.",
      "Comprueba la presión de las ruedas en frío, antes de rodar.",
    ],
    utiles: [CALCULADORA],
    bloques: [
      { icono: "❄️", titulo: "Protectores antihielo", categoria: "invierno", comparativa: "antihielo-parabrisas" },
      { icono: "🛞", titulo: "Ruedas con su presión", categoria: "infladores", comparativa: "infladores-neumaticos" },
      { icono: "🔋", titulo: "Si falla la batería de 12 V", categoria: "arrancadores", comparativa: "arrancadores-bateria" },
      { icono: "🧩", titulo: "Alfombrillas contra agua y barro", categoria: "alfombrillas", buscar: "alfombr", sin: "cargador|organizador", texto: "Van a medida: elige las que nombren tu coche y sus años.", comparativa: "alfombrillas" },
    ],
    guias: ["coche-electrico-en-invierno", "quitar-hielo-parabrisas-coche", "presion-neumaticos-coche-electrico", "arrancar-coche-electrico-bateria-12v"],
  },
  {
    slug: "calor-y-sol",
    icono: "☀️",
    nombre: "Calor y sol",
    titulo: "Parasoles y accesorios para el calor en el coche",
    h1: "Calor y sol",
    descripcion: "Parasoles de parabrisas y techo, neveras y fundas para que tu coche eléctrico no sea un horno, con el precio de Amazon.es revisado cada día.",
    intro: ["Un coche aparcado al sol obliga al aire acondicionado a trabajar más al arrancar. Tapar el parabrisas y, si lo tienes, el techo de cristal es lo más barato que puedes hacer."],
    consejos: [
      "Mide el parabrisas: un parasol pequeño deja entrar el sol por los lados.",
      "Si tu coche permite enfriar el habitáculo a distancia, hazlo mientras está enchufado.",
      "Nunca dejes a niños ni animales dentro de un coche parado al sol.",
    ],
    utiles: [],
    bloques: [
      { icono: "🪟", titulo: "Parasoles para el parabrisas", categoria: "parasoles", sin: "techo|panor", comparativa: "parasoles" },
      { icono: "☀️", titulo: "Para el techo de cristal", categoria: "parasoles", buscar: "techo|panor", texto: "Van a medida: comprueba que nombran tu modelo.", comparativa: "parasoles" },
      { icono: "🧊", titulo: "Neveras para el coche", categoria: "neveras", comparativa: "neveras-coche" },
    ],
    guias: ["coche-electrico-en-verano", "viajar-con-perro-en-coche-electrico"],
  },
  {
    slug: "perro-y-ninos",
    icono: "🐕",
    nombre: "Con perro o niños",
    titulo: "Llevar perro o niños en el coche: qué comprar",
    h1: "Con perro o con niños",
    descripcion: "Fundas para llevar al perro, organizadores con bandeja y fundas de asiento para viajar con niños en tu eléctrico, con su precio en Amazon.es.",
    intro: ["Pelo, migas y barro acaban siempre en el asiento de atrás. Una funda que se quita y se lava ahorra muchas horas de aspiradora."],
    consejos: [
      "La funda no sujeta al perro: necesita su arnés, transportín o rejilla.",
      "Comprueba que la funda deja libres los anclajes ISOFIX y los cinturones.",
      "En asientos con airbag lateral, solo fundas preparadas para él.",
    ],
    utiles: [],
    bloques: [
      { icono: "🐕", titulo: "Fundas para el perro", categoria: "mascotas", comparativa: "fundas-perro" },
      { icono: "🎒", titulo: "Organizadores para niños", categoria: "asiento", comparativa: "organizadores-asiento" },
      { icono: "💺", titulo: "Fundas de asiento", categoria: "fundas", sin: "perro", comparativa: "fundas-asiento" },
      { icono: "🧹", titulo: "Aspiradores de mano", categoria: "aspiradores", comparativa: "aspiradores-coche" },
    ],
    guias: ["viajar-con-perro-en-coche-electrico", "organizar-maletero-coche-electrico"],
  },
  {
    slug: "limpiar-el-coche",
    icono: "🧽",
    nombre: "Limpiar el coche",
    titulo: "Limpiar el coche por dentro y por fuera: qué usar",
    h1: "Limpiar el coche",
    descripcion: "Aspiradores de mano, kits de limpieza y alfombrillas lavables para tener tu coche eléctrico como nuevo, con el precio de Amazon.es revisado cada día.",
    intro: ["Con un aspirador de mano y un juego de cepillos se mantiene el interior sin pasar por el lavadero. Las alfombrillas de goma hacen el resto: se sacan, se aclaran y listo."],
    consejos: [
      "Para arena y pelo importa más una buena boquilla con cepillo que la cifra de succión.",
      "En la pantalla, paño de microfibra y nada de limpiacristales con amoniaco.",
      "No apuntes con agua a presión al conector de carga.",
    ],
    utiles: [],
    bloques: [
      { icono: "🧹", titulo: "Aspiradores de coche", categoria: "aspiradores", comparativa: "aspiradores-coche" },
      { icono: "🧽", titulo: "Kits de limpieza", categoria: "limpieza", comparativa: "limpieza-coche" },
      { icono: "🧩", titulo: "Alfombrillas fáciles de lavar", categoria: "alfombrillas", buscar: "alfombr.*(tpe|goma|3d|caucho)", comparativa: "alfombrillas" },
    ],
    guias: ["accesorios-baratos-coche-electrico", "primeros-accesorios-coche-electrico"],
  },
  {
    slug: "proteger-el-coche",
    icono: "🛡️",
    nombre: "Proteger el coche",
    titulo: "Proteger el coche eléctrico de golpes y arañazos",
    h1: "Proteger el coche",
    descripcion: "Protectores de umbral, guardabarros, cristales de pantalla y cámaras para cuidar tu eléctrico desde el primer día, con su precio en Amazon.es.",
    intro: ["Las zonas que antes se marcan son los umbrales de las puertas, los pasos de rueda y la pantalla. Casi todo va a medida, así que elige siempre lo que nombre tu modelo."],
    consejos: [
      "Limpia y seca bien la zona antes de pegar un protector de umbral.",
      "Si unos guardabarros piden taladrar, piénsalo dos veces: los hay que usan los tornillos de serie.",
      "Las dashcam tienen límites legales en España: lee la guía antes de instalar una.",
    ],
    utiles: [],
    bloques: [
      { icono: "🚪", titulo: "Protectores de umbral", buscar: "umbral" },
      { icono: "🛞", titulo: "Guardabarros y faldillas", buscar: "guardabarros|faldilla|antibarro", sin: "pegatina|adhesivo|umbral|rejilla" },
      { icono: "🖥️", titulo: "Protectores de pantalla", categoria: "pantalla", comparativa: "protectores-pantalla" },
      { icono: "📹", titulo: "Cámaras para coche", categoria: "camaras", comparativa: "camaras-coche" },
    ],
    guias: ["dashcam-legal-en-espana", "primeros-accesorios-coche-electrico", "robo-cable-de-carga-coche-electrico"],
  },
  {
    slug: "coche-nuevo",
    icono: "🎉",
    nombre: "Coche recién estrenado",
    titulo: "Coche eléctrico nuevo: qué comprar primero",
    h1: "Recién estrenado",
    descripcion: "Lo primero para un coche eléctrico nuevo: baliza V16, cable Tipo 2, protector de pantalla, alfombrillas y organizador, con su precio en Amazon.es.",
    intro: ["No hace falta comprarlo todo el primer día. Empieza por lo obligatorio y por lo que evita daños; lo demás, cuando lleves unas semanas y sepas qué echas en falta."],
    consejos: [
      "Mira antes qué trae tu coche: algunos incluyen el cable Tipo 2 o las alfombrillas.",
      "Lo que va a medida tiene que nombrar tu modelo y tus años.",
    ],
    utiles: [CALCULADORA],
    bloques: [
      { icono: "🚨", titulo: "Lo obligatorio: baliza V16", categoria: "emergencia", comparativa: "balizas-v16" },
      { icono: "🔌", titulo: "Un cable para cargar fuera", categoria: "carga", buscar: "cable", sin: "adaptador|bolsa|funda|wallbox|soporte|schuko", comparativa: "cables-tipo-2" },
      { icono: "🖥️", titulo: "Protector de pantalla", categoria: "pantalla", comparativa: "protectores-pantalla" },
      { icono: "🧩", titulo: "Alfombrillas", categoria: "alfombrillas", buscar: "alfombr", sin: "cargador|organizador", comparativa: "alfombrillas" },
      { icono: "🗃️", titulo: "Organizador de consola", categoria: "consola", sin: "cargador|relleno", comparativa: "organizadores-consola" },
    ],
    guias: ["primeros-accesorios-coche-electrico", "baliza-v16-obligatoria", "cable-tipo-2-cual-comprar", "organizar-maletero-coche-electrico"],
  },
  {
    slug: "menos-de-20-euros",
    icono: "💶",
    nombre: "Por menos de 20 €",
    titulo: "Accesorios de coche por menos de 20 euros",
    h1: "Por menos de 20 €",
    descripcion: "Accesorios útiles para tu coche eléctrico por menos de 20 euros en Amazon.es: soportes, cargadores USB-C, fundas de llave, parasoles y más.",
    intro: ["Detalles baratos que se usan a diario y que también sirven para regalar. Todo lo de esta página cuesta 20 € o menos según el último precio que hemos consultado."],
    consejos: ["Fíjate en los gastos de envío si no tienes Prime.", "Si es para regalar, elige algo universal: lo que va a medida exige saber el modelo exacto."],
    utiles: [],
    bloques: [
      { icono: "📲", titulo: "Soportes de móvil", categoria: "soportes", maxEuros: 20, comparativa: "soportes-movil" },
      { icono: "⚡", titulo: "Cargadores USB-C", categoria: "cargadores-usb", buscar: "cargador", sin: "portavasos|cubierta|inal[aá]mbric|wireless", maxEuros: 20, comparativa: "cargadores-usb-coche" },
      { icono: "🔑", titulo: "Fundas de llave", categoria: "llaves", maxEuros: 20, comparativa: "fundas-llave" },
      { icono: "☀️", titulo: "Parasoles", categoria: "parasoles", maxEuros: 20, comparativa: "parasoles" },
      { icono: "💡", titulo: "Luces de interior", categoria: "luces", maxEuros: 20, comparativa: "luces-interior" },
    ],
    guias: ["accesorios-baratos-coche-electrico", "regalos-para-coche-electrico", "regalos-de-reyes-coche-electrico"],
  },
];

export const MENU_LATERAL: EntradaMenu[] = [
  { grupo: "Hoy", icono: "⚡", nombre: "Chollos de hoy", href: "/#chollos-hoy", soloAncho: true },
  { grupo: "Hoy", icono: "🔥", nombre: "Lo más mirado", href: "/#mas-visto", soloAncho: true },
  { grupo: "Hoy", icono: "📉", nombre: "Bajadas de precio", href: "/bajadas-de-precio", soloAncho: true },
  { grupo: "Hoy", icono: "📢", nombre: "Canal de Telegram", href: TELEGRAM, soloAncho: true },
  ...SECCIONES.map((s) => ({ grupo: "¿Qué necesitas?", icono: s.icono, nombre: s.nombre, href: `/para/${s.slug}` })),
  ...MODELOS_WEB.slice(0, 8).map((m) => ({ grupo: "Tu coche", icono: "🚗", nombre: m.nombre, href: `/modelo/${m.id}`, soloAncho: true })),
  { grupo: "Tu coche", icono: "🔎", nombre: "Elegir otro coche", href: "/#tu-coche", soloAncho: true },
  ...COMPARATIVAS.map((c) => ({ grupo: c.grupo, icono: c.icono, nombre: c.nombre, href: `/comparativas/${c.id}` })),
  { grupo: "Ayuda", icono: "🧺", nombre: "Kits en un clic", href: "/kits" },
  { grupo: "Ayuda", icono: "🧮", nombre: "Calculadora de carga", href: "/calculadora-carga-coche-electrico" },
  { grupo: "Ayuda", icono: "📚", nombre: "Guías de compra", href: "/guias" },
  { grupo: "Ayuda", icono: "🏆", nombre: "Los mejores…", href: "/mejores" },
];
